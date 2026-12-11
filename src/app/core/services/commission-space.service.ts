import { Injectable, computed, signal } from '@angular/core';
import { COMMISSION_MEETINGS, COMMISSION_MESSAGES, READ_MESSAGES } from '../data/commission-space.data';
import { CommissionMessage } from '../models';
import { mockResponse, readStore, writeStore } from './mock-api';

const READ_KEY = 'ralsn.commission-read';

// Espaces d'échange des commissions : discussion, réunions, messages non lus.
// Avec le backend : GET/POST /api/commissions/:slug/messages, POST .../read.
@Injectable({ providedIn: 'root' })
export class CommissionSpaceService {
  private readonly store = signal<CommissionMessage[]>(structuredClone(COMMISSION_MESSAGES));
  private readonly read = signal<string[]>(readStore(READ_KEY, READ_MESSAGES));

  readonly meetings = COMMISSION_MEETINGS;

  /** Messages d'une commission, épinglés d'abord. À lire dans un computed : la liste suit les nouveaux messages. */
  messages(pole: string): CommissionMessage[] {
    return this.store()
      .filter((m) => m.pole === pole)
      .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.at.localeCompare(a.at));
  }

  /** Nombre de messages non lus par commission. */
  readonly unread = computed(() => {
    const read = new Set(this.read());
    const counts: Record<string, number> = {};
    for (const m of this.store()) if (!read.has(m.id)) counts[m.pole] = (counts[m.pole] ?? 0) + 1;
    return counts;
  });

  unreadFor(poles: string[]) {
    return poles.reduce((sum, p) => sum + (this.unread()[p] ?? 0), 0);
  }

  isUnread(id: string) {
    return !this.read().includes(id);
  }

  nextMeeting(pole: string) {
    const now = new Date().toISOString();
    return this.meetings.filter((m) => m.pole === pole && m.at >= now).sort((a, b) => a.at.localeCompare(b.at))[0];
  }

  markRead(pole: string) {
    const ids = this.store().filter((m) => m.pole === pole).map((m) => m.id);
    this.read.update((list) => [...new Set([...list, ...ids])]);
    writeStore(READ_KEY, this.read());
  }

  post(pole: string, authorId: string, text: string) {
    const msg: CommissionMessage = { id: crypto.randomUUID(), pole, authorId, text, at: new Date().toISOString(), likes: [] };
    this.store.update((list) => [msg, ...list]);
    this.read.update((list) => [...list, msg.id]);
    return mockResponse(msg, 250, 'POST /api/commissions/:slug/messages');
  }

  reply(id: string, authorId: string, text: string) {
    this.store.update((list) =>
      list.map((m) =>
        m.id === id ? { ...m, replies: [...(m.replies ?? []), { authorId, text, at: new Date().toISOString() }] } : m,
      ),
    );
    return mockResponse({ ok: true }, 250, 'POST /api/commissions/messages/:id/replies');
  }

  toggleLike(id: string, memberId: string) {
    this.store.update((list) =>
      list.map((m) =>
        m.id === id
          ? { ...m, likes: m.likes.includes(memberId) ? m.likes.filter((x) => x !== memberId) : [...m.likes, memberId] }
          : m,
      ),
    );
  }
}
