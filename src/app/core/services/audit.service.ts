import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { ApiCall, AuditCategory, AuditEntry, AuditStatus } from '../models';
import { apiCalls, setServerCalls } from './api-log';
import { api } from './api';

// Journal d'activité de la plateforme (Back-office > Audit).
// C'est le serveur qui écrit le journal, à chaque action sensible ; il ne peut être ni modifié ni effacé.
@Injectable({ providedIn: 'root' })
export class AuditService {
  private readonly http = inject(HttpClient);
  private readonly store = signal<AuditEntry[]>([]);
  readonly entries = this.store.asReadonly();
  /** Appels API : ceux de ce navigateur (en direct) puis ceux enregistrés par le serveur. */
  readonly apiCalls = apiCalls;
  readonly loading = signal(false);

  /** À appeler à l'ouverture de l'écran d'audit. */
  load() {
    this.loading.set(true);
    this.http.get<AuditEntry[]>(api('/admin/audit')).subscribe({
      next: (list) => {
        this.store.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
    this.http.get<ApiCall[]>(api('/admin/api-calls')).subscribe({
      next: (list) => setServerCalls(list),
      error: () => undefined,
    });
  }

  /** Conservé pour compatibilité : l'écriture se fait désormais côté serveur. */
  record(_category: AuditCategory, _action: string, _target: string, _status: AuditStatus = 'ok', _details?: Record<string, string>) {
    // Rien à faire : l'API journalise elle-même.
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
