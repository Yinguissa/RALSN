import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ROLE_LABELS } from '../../../../core/models/labels';
import {
  ActivityDetail,
  ActivityHour,
  ActivityService,
  ActivityUser,
  ActivityView,
} from '../../../../core/services/activity.service';
import { Icon } from '../../../../shared/components';
import { CountUp } from '../../../../shared/directives';
import { Search } from '../../../../shared/utils';

const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const JOURS_COURTS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

type Presence = 'tous' | 'en-ligne' | 'actifs' | 'inactifs';

/** Grille 7 jours × 24 heures, à l'heure locale du navigateur (lundi en premier). */
function grid(hours: ActivityHour[]): number[][] {
  const g = Array.from({ length: 7 }, () => Array<number>(24).fill(0));
  for (const h of hours) {
    const d = new Date(h.at);
    g[(d.getDay() + 6) % 7][d.getHours()] += h.count;
  }
  return g;
}

/** Niveau 0 à 4 pour la couleur d'une case. */
function level(v: number, max: number) {
  if (!v || !max) return 0;
  return Math.min(4, Math.ceil((v / max) * 4));
}

function hourLabel(h: number) {
  return `${h} h`;
}

// Activité des utilisateurs : qui est en ligne, qui fait quoi, et à quelles heures le site est utilisé.
@Component({
  selector: 'app-user-activity',
  imports: [DatePipe, DecimalPipe, Icon, CountUp],
  templateUrl: './user-activity.html',
  styleUrl: './user-activity.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'close()', '(window:resize)': 'onResize()' },
})
export class UserActivity {
  protected readonly width = signal(innerWidth);
  /** Graduation des heures : toutes les 3 h, ou toutes les 6 h sur téléphone. */
  protected readonly step = computed(() => (this.width() < 700 ? 6 : 3));

  protected onResize() {
    this.width.set(innerWidth);
  }
  private readonly service = inject(ActivityService);

  protected readonly roles: Record<string, string> = { ...ROLE_LABELS };
  protected readonly days = signal(30);
  protected readonly data = signal<ActivityView | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal(false);

  protected readonly search = new Search();
  protected readonly presence = signal<Presence>('tous');
  protected readonly role = signal('');

  protected readonly detail = signal<ActivityDetail | null>(null);
  protected readonly detailLoading = signal(false);

  protected readonly hoursAxis = Array.from({ length: 24 }, (_, i) => i);
  protected readonly dayNames = JOURS_COURTS;
  protected readonly timezone = (() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const off = -new Date().getTimezoneOffset() / 60;
    return `${tz.replace(/_/g, ' ')} (UTC${off >= 0 ? '+' : ''}${off})`;
  })();

  constructor() {
    this.load();
  }

  protected load() {
    this.loading.set(true);
    this.error.set(false);
    this.service.view(this.days()).subscribe({
      next: (v) => {
        this.data.set(v);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set(true);
      },
    });
  }

  protected setDays(d: number) {
    this.days.set(d);
    this.load();
    const open = this.detail();
    if (open) this.open(open.user);
  }

  // --- Carte des horaires ---

  protected readonly heat = computed(() => {
    const g = grid(this.data()?.hours ?? []);
    const max = Math.max(0, ...g.flat());
    return {
      rows: g.map((row, d) => ({
        day: JOURS_COURTS[d],
        cells: row.map((v, h) => ({
          v,
          h,
          l: level(v, max),
          tip: `${JOURS[d]}, ${h} h – ${h + 1} h : ${v} action${v > 1 ? 's' : ''}`,
        })),
      })),
      max,
    };
  });

  /** Résumé lisible : heure de pointe, jour le plus actif, part de l'activité en journée. */
  protected readonly insights = computed(() => {
    const g = grid(this.data()?.hours ?? []);
    const total = g.flat().reduce((a, b) => a + b, 0);
    if (!total) return null;
    const parHeure = this.hoursAxis.map((h) => g.reduce((s, row) => s + row[h], 0));
    const parJour = g.map((row) => row.reduce((a, b) => a + b, 0));
    const pic = parHeure.indexOf(Math.max(...parHeure));
    const jour = parJour.indexOf(Math.max(...parJour));
    const bureau = parHeure.slice(8, 18).reduce((a, b) => a + b, 0);
    const soir =
      parHeure.slice(18).reduce((a, b) => a + b, 0) +
      parHeure.slice(0, 6).reduce((a, b) => a + b, 0);
    return {
      peak: `${hourLabel(pic)} – ${hourLabel(pic + 1)}`,
      day: JOURS[jour],
      office: Math.round((bureau / total) * 100),
      night: Math.round((soir / total) * 100),
      total,
      byHour: parHeure.map((v) => ({ v, pct: (v / Math.max(...parHeure)) * 100 })),
    };
  });

  // --- Liste des utilisateurs ---

  protected readonly roleIds = computed(() => [
    ...new Set((this.data()?.users ?? []).map((u) => u.role)),
  ]);

  protected readonly users = computed(() => {
    const q = this.search.query();
    const monthAgo = Date.now() - this.days() * 86_400_000;
    return (this.data()?.users ?? []).filter((u) => {
      const seen = u.lastSeen ? new Date(u.lastSeen).getTime() : 0;
      const p = this.presence();
      return (
        (!q || `${u.name} ${u.email}`.toLowerCase().includes(q)) &&
        (!this.role() || u.role === this.role()) &&
        (p === 'tous' ||
          (p === 'en-ligne' && u.online) ||
          (p === 'actifs' && seen >= monthAgo) ||
          (p === 'inactifs' && seen < monthAgo))
      );
    });
  });

  protected initials(name: string) {
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('');
  }

  /** « à l'instant », « il y a 12 min », « il y a 3 h », « hier », « il y a 5 j », sinon la date. */
  protected ago(iso?: string | null) {
    if (!iso) return 'Jamais';
    const s = (Date.now() - new Date(iso).getTime()) / 1000;
    if (s < 60) return "À l'instant";
    if (s < 3600) return `Il y a ${Math.floor(s / 60)} min`;
    if (s < 86_400) return `Il y a ${Math.floor(s / 3600)} h`;
    if (s < 172_800) return 'Hier';
    if (s < 30 * 86_400) return `Il y a ${Math.floor(s / 86_400)} j`;
    return new Date(iso).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  /** Fraîcheur de la dernière présence, pour la couleur : en ligne, récent, ancien. */
  protected freshness(u: ActivityUser) {
    if (u.online) return 'online';
    if (!u.lastSeen) return 'never';
    const s = (Date.now() - new Date(u.lastSeen).getTime()) / 1000;
    return s < 86_400 ? 'today' : s < 7 * 86_400 ? 'week' : 'old';
  }

  // --- Détail d'un utilisateur ---

  protected open(u: ActivityUser) {
    this.detailLoading.set(true);
    this.detail.set({ user: u, timeline: [], devices: [], hours: [] });
    this.service.detail(u.id, this.days()).subscribe({
      next: (d) => {
        this.detail.set(d);
        this.detailLoading.set(false);
      },
      error: () => this.detailLoading.set(false),
    });
  }

  /** Dernière connexion : celle du compte, sinon la plus récente de l'historique. */
  protected readonly lastLogin = computed(() => {
    const d = this.detail();
    return (
      d?.user.lastLogin ??
      d?.timeline.find((a) => a.action === 'Connexion' && a.status === 'ok')?.at ??
      null
    );
  });

  protected close() {
    this.detail.set(null);
  }

  /** Ses horaires habituels : 24 barres (heure locale). */
  protected readonly detailHours = computed(() => {
    const g = grid(this.detail()?.hours ?? []);
    const byHour = this.hoursAxis.map((h) => g.reduce((s, row) => s + row[h], 0));
    const max = Math.max(1, ...byHour);
    const total = byHour.reduce((a, b) => a + b, 0);
    const pic = byHour.indexOf(Math.max(...byHour));
    return {
      bars: byHour.map((v, h) => ({ v, h, pct: (v / max) * 100 })),
      total,
      peak: total ? `${hourLabel(pic)} – ${hourLabel(pic + 1)}` : '',
    };
  });

  /** Fil chronologique regroupé par jour. */
  protected readonly timeline = computed(() => {
    const groups: { label: string; items: ActivityDetail['timeline'] }[] = [];
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86_400_000).toDateString();
    for (const a of this.detail()?.timeline ?? []) {
      const d = new Date(a.at);
      const key = d.toDateString();
      const label =
        key === today
          ? "Aujourd'hui"
          : key === yesterday
            ? 'Hier'
            : d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
      const last = groups[groups.length - 1];
      if (last?.label === label) last.items.push(a);
      else groups.push({ label, items: [a] });
    }
    return groups;
  });

  protected icon(category: string) {
    return (
      (
        {
          connexion: 'key',
          adhesion: 'mail',
          membre: 'users',
          contenu: 'edit',
          paiement: 'card',
          apparence: 'image',
          acces: 'shield',
        } as Record<string, string>
      )[category] ?? 'info'
    );
  }

  protected deviceIcon(type: string) {
    return type === 'ordinateur' ? 'laptop' : 'mobile';
  }
}
