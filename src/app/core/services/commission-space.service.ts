import { HttpClient } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { tap } from 'rxjs';
import { CommissionMeeting, CommissionMessage } from '../models';
import { api } from './api';
import { AuthService } from './auth.service';

interface Space {
  messages: CommissionMessage[];
  meetings: CommissionMeeting[];
  unread: string[];
}

// Espaces d'échange des commissions du membre connecté : discussion, réunions, messages non lus.
// Rechargés toutes les minutes tant que la page est visible.
@Injectable({ providedIn: 'root' })
export class CommissionSpaceService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly store = signal<CommissionMessage[]>([]);
  private readonly unreadIds = signal<Set<string>>(new Set());
  private readonly meetingStore = signal<CommissionMeeting[]>([]);
  private timer: ReturnType<typeof setInterval> | undefined;

  readonly meetings = this.meetingStore.asReadonly();

  constructor() {
    effect(() => {
      const user = this.auth.user();
      untracked(() => {
        clearInterval(this.timer);
        if (!user?.memberId) {
          this.store.set([]);
          this.unreadIds.set(new Set());
          this.meetingStore.set([]);
          return;
        }
        this.reload();
        this.timer = setInterval(() => document.visibilityState === 'visible' && this.reload(), 60_000);
      });
    });
  }

  reload() {
    this.http.get<Space>(api('/commissions/space')).subscribe({
      next: (s) => {
        this.store.set(s.messages);
        this.meetingStore.set(s.meetings);
        this.unreadIds.set(new Set(s.unread));
      },
      error: () => undefined,
    });
  }

  /** Messages d'une commission, épinglés d'abord. À lire dans un computed : la liste suit les nouveaux messages. */
  messages(pole: string): CommissionMessage[] {
    return this.store()
      .filter((m) => m.pole === pole)
      .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.at.localeCompare(a.at));
  }

  /** Nombre de messages non lus par commission. */
  readonly unread = computed(() => {
    const ids = this.unreadIds();
    const counts: Record<string, number> = {};
    for (const m of this.store()) if (ids.has(m.id)) counts[m.pole] = (counts[m.pole] ?? 0) + 1;
    return counts;
  });

  unreadFor(poles: string[]) {
    return poles.reduce((sum, p) => sum + (this.unread()[p] ?? 0), 0);
  }

  isUnread(id: string) {
    return this.unreadIds().has(id);
  }

  nextMeeting(pole: string) {
    const now = new Date().toISOString();
    return this.meetingStore()
      .filter((m) => m.pole === pole && m.at >= now)
      .sort((a, b) => a.at.localeCompare(b.at))[0];
  }

  markRead(pole: string) {
    const ids = new Set(this.store().filter((m) => m.pole === pole).map((m) => m.id));
    if (![...ids].some((id) => this.unreadIds().has(id))) return;
    this.unreadIds.update((set) => new Set([...set].filter((id) => !ids.has(id))));
    this.http.post(api(`/commissions/${pole}/read`), {}).subscribe({ error: () => undefined });
  }

  post(pole: string, _authorId: string, text: string) {
    return this.http
      .post<CommissionMessage>(api(`/commissions/${pole}/messages`), { text })
      .pipe(tap((msg) => this.store.update((list) => [msg, ...list])));
  }

  reply(id: string, authorId: string, text: string) {
    return this.http.post<{ ok: boolean }>(api(`/commissions/messages/${id}/replies`), { text }).pipe(
      tap(() =>
        this.store.update((list) =>
          list.map((m) =>
            m.id === id ? { ...m, replies: [...(m.replies ?? []), { authorId, text, at: new Date().toISOString() }] } : m,
          ),
        ),
      ),
    );
  }

  toggleLike(id: string, memberId: string) {
    // Affichage immédiat, puis la liste exacte renvoyée par le serveur.
    this.store.update((list) =>
      list.map((m) =>
        m.id === id
          ? { ...m, likes: m.likes.includes(memberId) ? m.likes.filter((x) => x !== memberId) : [...m.likes, memberId] }
          : m,
      ),
    );
    this.http.post<string[]>(api(`/commissions/messages/${id}/like`), {}).subscribe({
      next: (likes) => this.store.update((list) => list.map((m) => (m.id === id ? { ...m, likes } : m))),
      error: () => this.reload(),
    });
  }
}
