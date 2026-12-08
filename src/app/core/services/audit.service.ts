import { Injectable, signal } from '@angular/core';
import { AUDIT_HISTORY } from '../data/audit.data';
import { AuditCategory, AuditEntry, AuditStatus, Role } from '../models';
import { apiCalls } from './api-log';
import { readStore, writeStore } from './mock-api';

const STORE_KEY = 'ralsn.audit';

// Journal d'activité de la plateforme (Back-office > Audit).
// Les services appellent record() à chaque action sensible.
// Avec le backend, c'est le serveur qui écrit le journal : record() sera retiré
// et list() appellera GET /api/audit.
@Injectable({ providedIn: 'root' })
export class AuditService {
  private readonly store = signal<AuditEntry[]>([...readStore<AuditEntry[]>(STORE_KEY, []), ...AUDIT_HISTORY]);

  readonly entries = this.store.asReadonly();
  readonly apiCalls = apiCalls;

  record(category: AuditCategory, action: string, target: string, status: AuditStatus = 'ok', details?: Record<string, string>) {
    const session = readStore<{ email: string; role: Role } | null>('ralsn.session', null);
    const entry: AuditEntry = {
      id: `live-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      at: new Date().toISOString(),
      actor: session?.email ?? 'visiteur',
      role: session?.role ?? 'visiteur',
      category,
      action,
      target,
      status,
      ip: 'Ce navigateur',
      details,
    };
    this.store.update((list) => [entry, ...list]);
    writeStore(
      STORE_KEY,
      this.store().filter((e) => e.id.startsWith('live-')).slice(0, 200),
    );
  }

  toCsv(list: AuditEntry[]): string {
    const head = ['Date', 'Utilisateur', 'Rôle', 'Catégorie', 'Action', 'Cible', 'Statut', 'Adresse IP'];
    const rows = list.map((e) =>
      [e.at, e.actor, e.role, e.category, e.action, e.target, e.status, e.ip]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(';'),
    );
    return 'data:text/csv;charset=utf-8,' + encodeURIComponent([head.join(';'), ...rows].join('\n'));
  }
}
