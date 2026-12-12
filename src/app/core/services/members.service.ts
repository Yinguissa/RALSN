import { HttpClient } from '@angular/common/http';
import { Injectable, effect, inject, signal, untracked } from '@angular/core';
import { map, tap } from 'rxjs';
import { Member } from '../models';
import { api, mediaUrl } from './api';
import { AuthService } from './auth.service';

// Annuaire des membres. Chargé à la connexion ; vide pour les visiteurs.
@Injectable({ providedIn: 'root' })
export class MembersService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly store = signal<Member[]>([]);
  readonly members = this.store.asReadonly();
  /** true une fois la première liste reçue. */
  readonly loaded = signal(false);

  constructor() {
    effect(() => {
      const user = this.auth.user();
      untracked(() => (user ? this.reload() : (this.store.set([]), this.loaded.set(false))));
    });
  }

  reload() {
    this.list().subscribe();
  }

  list() {
    return this.http.get<Member[]>(api('/members')).pipe(
      map((list) => list.map(withMedia)),
      tap((list) => {
        this.store.set(list);
        this.loaded.set(true);
      }),
    );
  }

  byId(id: string): Member | undefined {
    return this.store().find((m) => m.id === id);
  }

  /** Mise à jour partielle (profil, commissions, préférences). L'écran change tout de suite, puis suit la réponse du serveur. */
  update(id: string, changes: Partial<Member>) {
    const before = this.byId(id);
    this.store.update((list) => list.map((m) => (m.id === id ? { ...m, ...changes } : m)));
    const body: Record<string, unknown> = { ...changes };
    delete body['feeStatus'];
    // La photo n'est envoyée que si elle a changé : une nouvelle image (data:) ou sa suppression.
    if ('photo' in changes) {
      if (changes.photo && !changes.photo.startsWith('data:')) delete body['photo'];
      else if (!changes.photo) body['photo'] = null;
    }
    return this.http.patch<Member>(api(`/members/${id}`), body).pipe(
      map(withMedia),
      tap({
        next: (m) => this.replace(m),
        error: () => before && this.replace(before),
      }),
    );
  }

  toggleSuspension(id: string) {
    const member = this.byId(id);
    if (!member) return;
    const status = member.status === 'actif' ? 'suspendu' : 'actif';
    this.http.patch<Member>(api(`/admin/members/${id}/status`), { status }).subscribe((m) => this.replace(withMedia(m)));
  }

  exportCsv(list: Member[]): string {
    const head = ['Numéro', 'Nom', 'Prénom', 'Fonction', 'Organisation', 'Pays', 'Sous-région', 'E-mail', 'Cotisation'];
    const rows = list.map((m) =>
      [m.number, m.lastName, m.firstName, m.title, m.organization, m.country, m.subRegion, m.email, m.feeStatus]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(';'),
    );
    return 'data:text/csv;charset=utf-8,' + encodeURIComponent([head.join(';'), ...rows].join('\n'));
  }

  private replace(member: Member) {
    this.store.update((list) => list.map((m) => (m.id === member.id ? member : m)));
  }
}

function withMedia(m: Member): Member {
  return { ...m, photo: mediaUrl(m.photo) };
}
