import { Injectable, computed, signal } from '@angular/core';
import { NOTIFICATIONS } from '../data/content.data';

@Injectable({ providedIn: 'root' })
export class NotificationsService {
  private readonly store = signal(structuredClone(NOTIFICATIONS));
  readonly items = this.store.asReadonly();
  readonly unread = computed(() => this.store().filter((n) => !n.read).length);

  markAllRead() {
    this.store.update((list) => list.map((n) => ({ ...n, read: true })));
  }
}
