import { HttpClient } from '@angular/common/http';
import { Injectable, effect, inject, signal, untracked } from '@angular/core';
import { peutVoir } from '../models/access';
import { api } from './api';
import { AuthService } from './auth.service';

export interface Attachment {
  name: string;
  type: string;
  size: number;
  image: boolean;
}

export interface SupportPerson {
  id: string;
  name: string;
  email: string;
  role: string;
  color: string;
}

export interface SupportConversation {
  id: string;
  subject: string;
  status: 'ouverte' | 'resolue';
  createdAt: string;
  lastAt: string;
  unread: number;
  lastMessage: string;
  lastFromSupport: boolean;
  requester: SupportPerson;
}

export interface SupportMessage {
  id: string;
  text: string;
  at: string;
  fromSupport: boolean;
  mine: boolean;
  author: string;
  file?: Attachment | null;
}

export interface SupportThread {
  conversation: SupportConversation;
  messages: SupportMessage[];
}

export interface SalonAuthor {
  id: string;
  name: string;
  role: string;
  color: string;
}

export interface SalonMessage {
  id: string;
  text: string;
  at: string;
  mine: boolean;
  deleted: boolean;
  canDelete: boolean;
  author: SalonAuthor;
  file?: Attachment | null;
}

export interface SalonPage {
  messages: SalonMessage[];
  more: boolean;
  canWrite: boolean;
  participants: SalonAuthor[];
}

function form(fields: Record<string, string>, file?: File | null) {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.append(k, v);
  if (file) f.append('file', file, file.name);
  return f;
}

// Messageries : support (utilisateur ↔ Super admin / Bureau) et salon du back-office.
// Les compteurs de non-lus sont rechargés toutes les 30 s pour les pastilles des menus.
@Injectable({ providedIn: 'root' })
export class MessagingService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);

  /** Réponses du support non lues (côté utilisateur). */
  readonly mySupportUnread = signal(0);
  /** Conversations en attente de lecture (côté support). */
  readonly supportInbox = signal(0);
  /** Messages du salon non lus. */
  readonly salonUnread = signal(0);

  private timer: ReturnType<typeof setInterval> | undefined;

  constructor() {
    effect(() => {
      const user = this.auth.user();
      untracked(() => {
        clearInterval(this.timer);
        this.mySupportUnread.set(0);
        this.supportInbox.set(0);
        this.salonUnread.set(0);
        if (!user) return;
        this.refreshCounts();
        this.timer = setInterval(
          () => document.visibilityState === 'visible' && this.refreshCounts(),
          30_000,
        );
      });
    });
  }

  refreshCounts() {
    const role = this.auth.user()?.role;
    if (!role) return;
    if (this.auth.user()?.memberId) {
      this.http
        .get<{ count: number }>(api('/me/support/unread'))
        .subscribe({ next: (r) => this.mySupportUnread.set(r.count), error: () => undefined });
    }
    if (peutVoir(role, 'support')) {
      this.http
        .get<{ count: number }>(api('/admin/support/unread'))
        .subscribe({ next: (r) => this.supportInbox.set(r.count), error: () => undefined });
    }
    if (peutVoir(role, 'salon')) {
      this.http
        .get<{ count: number }>(api('/admin/salon/unread'))
        .subscribe({ next: (r) => this.salonUnread.set(r.count), error: () => undefined });
    }
  }

  // ---------- Support, côté utilisateur ----------

  myConversations() {
    return this.http.get<SupportConversation[]>(api('/me/support'));
  }

  openConversation(subject: string, text: string, file?: File | null) {
    return this.http.post<SupportThread>(api('/me/support'), form({ subject, text }, file));
  }

  myThread(id: string) {
    return this.http.get<SupportThread>(api(`/me/support/${id}`));
  }

  replyAsMember(id: string, text: string, file?: File | null) {
    return this.http.post<SupportMessage>(api(`/me/support/${id}/messages`), form({ text }, file));
  }

  // ---------- Support, côté équipe ----------

  inbox() {
    return this.http.get<SupportConversation[]>(api('/admin/support'));
  }

  thread(id: string) {
    return this.http.get<SupportThread>(api(`/admin/support/${id}`));
  }

  replyAsSupport(id: string, text: string, file?: File | null) {
    return this.http.post<SupportMessage>(
      api(`/admin/support/${id}/messages`),
      form({ text }, file),
    );
  }

  setStatus(id: string, status: 'ouverte' | 'resolue') {
    return this.http.patch<SupportConversation>(api(`/admin/support/${id}`), { status });
  }

  supportFile(messageId: string) {
    return this.http.get(api(`/support/files/${messageId}`), { responseType: 'blob' });
  }

  // ---------- Salon ----------

  salon(before?: string) {
    return this.http.get<SalonPage>(
      api('/admin/salon' + (before ? `?before=${encodeURIComponent(before)}` : '')),
    );
  }

  postSalon(text: string, file?: File | null) {
    return this.http.post<SalonMessage>(api('/admin/salon'), form({ text }, file));
  }

  deleteSalon(id: string) {
    return this.http.delete<SalonMessage>(api(`/admin/salon/${id}`));
  }

  salonFile(id: string) {
    return this.http.get(api(`/admin/salon/files/${id}`), { responseType: 'blob' });
  }
}
