import { HttpClient } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { NotificationItem } from '../models';
import { api } from './api';
import { AuthService } from './auth.service';

// Notifications de l'espace membre (cloche). Rechargées toutes les 2 minutes tant que la page est ouverte.
@Injectable({ providedIn: 'root' })
export class NotificationsService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly store = signal<NotificationItem[]>([]);
  readonly items = this.store.asReadonly();
  readonly unread = computed(() => this.store().filter((n) => !n.read).length);
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor() {
    effect(() => {
      const user = this.auth.user();
      untracked(() => {
        clearInterval(this.timer);
        if (!user) return this.store.set([]);
        this.reload();
        this.timer = setInterval(() => document.visibilityState === 'visible' && this.reload(), 120_000);
      });
    });
  }

  reload() {
    this.http.get<NotificationItem[]>(api('/me/notifications')).subscribe({ next: (l) => this.store.set(l), error: () => undefined });
  }

  markAllRead() {
    this.store.update((list) => list.map((n) => ({ ...n, read: true })));
    this.http.post(api('/me/notifications/read'), {}).subscribe({ error: () => undefined });
  }
}
