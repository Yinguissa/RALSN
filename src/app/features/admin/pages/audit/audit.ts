import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { AuditCategory, AuditEntry, AuditStatus } from '../../../../core/models';
import { AUDIT_CATEGORY_LABELS, AUDIT_STATUS_LABELS, ROLE_LABELS } from '../../../../core/models/labels';
import { AuditService } from '../../../../core/services/audit.service';
import { Icon, Pagination, Skeleton } from '../../../../shared/components';
import { Pager, Search } from '../../../../shared/utils';
import { CountUp } from '../../../../shared/directives';
import { UserActivity } from './user-activity';

type Tab = 'journal' | 'utilisateurs' | 'api' | 'sante';

const DAY = 24 * 60 * 60 * 1000;
const PERIODS = { '24h': DAY, '7j': 7 * DAY, '30j': 30 * DAY } as const;

// Audit : tout ce qui se passe sur la plateforme, en lecture seule.
// Trois vues : journal d'activité, appels API, santé de l'API par point d'accès.
@Component({
  selector: 'app-audit-page',
  imports: [DatePipe, DecimalPipe, Icon, CountUp, Pagination, Skeleton, UserActivity],
  templateUrl: './audit.html',
  styleUrl: './audit.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuditPage {
  protected readonly audit = inject(AuditService);

  constructor() {
    this.audit.load();
  }

  protected readonly categories = AUDIT_CATEGORY_LABELS;
  protected readonly categoryIds = Object.keys(AUDIT_CATEGORY_LABELS) as AuditCategory[];
  protected readonly statuses = AUDIT_STATUS_LABELS;
  protected readonly roles: Record<string, string> = { ...ROLE_LABELS, visiteur: 'Visiteur' };

  protected readonly tabs: { id: Tab; label: string }[] = [
    { id: 'journal', label: "Journal d'activité" },
    { id: 'utilisateurs', label: 'Activité des utilisateurs' },
    { id: 'api', label: 'Appels API' },
    { id: 'sante', label: "Santé de l'API" },
  ];
  protected readonly tab = signal<Tab>('journal');

  // Filtres du journal
  protected readonly search = new Search();
  protected readonly category = signal<AuditCategory | ''>('');
  protected readonly status = signal<AuditStatus | ''>('');
  protected readonly period = signal<keyof typeof PERIODS | ''>('7j');

  // Filtres des appels API
  protected readonly apiSearch = new Search();
  protected readonly apiMethod = signal('');
  protected readonly apiCode = signal<'' | '2' | '4' | '5'>('');

  protected readonly selected = signal<AuditEntry | null>(null);

  protected readonly entries = computed(() => {
    const q = this.search.query();
    const since = this.period() ? Date.now() - PERIODS[this.period() as keyof typeof PERIODS] : 0;
    return this.audit.entries().filter(
      (e) =>
        (!q || `${e.actor} ${e.action} ${e.target} ${e.ip}`.toLowerCase().includes(q)) &&
        (!this.category() || e.category === this.category()) &&
        (!this.status() || e.status === this.status()) &&
        new Date(e.at).getTime() >= since,
    );
  });

  protected readonly calls = computed(() => {
    const q = this.apiSearch.query();
    return this.audit.apiCalls().filter(
      (c) =>
        (!q || `${c.path} ${c.actor}`.toLowerCase().includes(q)) &&
        (!this.apiMethod() || c.method === this.apiMethod()) &&
        (!this.apiCode() || String(c.status).startsWith(this.apiCode())),
    );
  });

  protected readonly entriesPager = new Pager(this.entries, 10);
  protected readonly callsPager = new Pager(this.calls, 12);

  /** Appels faits depuis l'ouverture de cette page dans ce navigateur. */
  protected readonly liveCount = computed(() => this.audit.apiCalls().filter((c) => c.id.startsWith('live-')).length);

  protected readonly kpis = computed(() => {
    const week = Date.now() - 7 * DAY;
    const recent = this.audit.entries().filter((e) => new Date(e.at).getTime() >= week);
    const calls = this.audit.apiCalls();
    const errors = calls.filter((c) => c.status >= 400).length;
    const normal = calls.filter((c) => c.durationMs < 10_000);
    return {
      actions: recent.length,
      refused: recent.filter((e) => e.status !== 'ok').length,
      calls: calls.length,
      errorRate: calls.length ? Math.round((errors / calls.length) * 100) : 0,
      avgMs: normal.length ? Math.round(normal.reduce((sum, c) => sum + c.durationMs, 0) / normal.length) : 0,
    };
  });

  /** Regroupe les appels par point d'accès pour repérer les lenteurs et les erreurs. */
  protected readonly health = computed(() => {
    const groups = new Map<string, { method: string; path: string; count: number; errors: number; total: number; last: string }>();
    for (const c of this.audit.apiCalls()) {
      const key = `${c.method} ${c.path}`;
      const g = groups.get(key) ?? { method: c.method, path: c.path, count: 0, errors: 0, total: 0, last: c.at };
      g.count++;
      g.total += c.durationMs;
      if (c.status >= 400) g.errors++;
      if (c.at > g.last) g.last = c.at;
      groups.set(key, g);
    }
    const list = [...groups.values()].map((g) => ({ ...g, avg: Math.round(g.total / g.count) }));
    const slowest = Math.max(1, ...list.map((g) => g.avg));
    return list
      .map((g) => ({ ...g, share: (g.avg / slowest) * 100, state: g.errors / g.count > 0.3 ? 'alerte' : g.avg > 400 ? 'lent' : 'ok' }))
      .sort((a, b) => b.count - a.count);
  });

  protected readonly csv = computed(() => this.audit.toCsv(this.entries()));

  protected detailsOf(entry: AuditEntry): [string, string][] {
    return Object.entries(entry.details ?? {});
  }

  protected codeClass(status: number): string {
    if (status >= 500) return 'tag--red';
    if (status >= 400) return 'tag--gold';
    return 'tag--green';
  }

  protected resetFilters(): void {
    this.search.clear();
    this.category.set('');
    this.status.set('');
    this.period.set('');
  }
}
