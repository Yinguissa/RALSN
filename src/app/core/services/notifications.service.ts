import { HttpClient } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { NotificationItem } from '../models';
import { api } from './api';
import { AuthService } from './auth.service';

// Notifications de l'espace membre (cloche, page, fenêtres d'alerte).
// Rechargées toutes les 45 s tant que l'onglet est visible, et dès qu'on revient sur l'onglet.
// Une notification qui n'était pas là au chargement précédent s'affiche aussi en fenêtre d'alerte.
@Injectable({ providedIn: 'root' })
export class NotificationsService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly store = signal<NotificationItem[]>([]);
  readonly items = this.store.asReadonly();
  readonly unread = computed(() => this.store().filter((n) => !n.read).length);
  /** Nouvelles notifications à montrer en fenêtre d'alerte (au plus 3 à la fois). */
  readonly toasts = signal<NotificationItem[]>([]);

  private timer: ReturnType<typeof setInterval> | undefined;
  private seen: Set<string> | null = null;

  constructor() {
    effect(() => {
      const user = this.auth.user();
      untracked(() => {
        clearInterval(this.timer);
        this.seen = null;
        this.toasts.set([]);
        if (!user) return this.store.set([]);
        this.reload();
        this.timer = setInterval(
          () => document.visibilityState === 'visible' && this.reload(),
          45_000,
        );
      });
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && this.auth.user()) this.reload();
    });
  }

  reload() {
    this.http.get<NotificationItem[]>(api('/me/notifications')).subscribe({
      next: (list) => {
        // Premier chargement : rien en alerte, on retient seulement ce qui existe déjà.
        if (this.seen) {
          const fresh = list.filter((n) => !n.read && !this.seen!.has(n.id));
          if (fresh.length) this.toasts.update((t) => [...fresh.reverse(), ...t].slice(0, 3));
        }
        this.seen = new Set(list.map((n) => n.id));
        this.store.set(list);
      },
      error: () => undefined,
    });
  }

  markRead(id: string) {
    const n = this.store().find((x) => x.id === id);
    this.dismiss(id);
    if (!n || n.read) return;
    this.store.update((list) => list.map((x) => (x.id === id ? { ...x, read: true } : x)));
    this.http.post(api(`/me/notifications/${id}/read`), {}).subscribe({ error: () => undefined });
  }

  markAllRead() {
    this.store.update((list) => list.map((n) => ({ ...n, read: true })));
    this.toasts.set([]);
    this.http.post(api('/me/notifications/read'), {}).subscribe({ error: () => undefined });
  }

  dismiss(id: string) {
    this.toasts.update((t) => t.filter((x) => x.id !== id));
  }
}
