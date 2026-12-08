import { Injectable, computed, inject, signal } from '@angular/core';
import { I18nService } from '../i18n';
import { mockResponse } from '../services/mock-api';
import { ChatMessage } from './assistant.models';
import { answer } from './knowledge';

const STORAGE_KEY = 'ralsn.assistant';
const MAX_MESSAGES = 60;
export const MAX_QUESTION_LENGTH = 500;

// Conversation avec l'assistant du site public.
// La conversation est gardée le temps de l'onglet (sessionStorage) : elle suit
// la personne d'une page à l'autre, puis disparaît.
// Avec le backend : remplacer mockResponse(answer(...)) par
// http.post<AssistantReply>('/api/assistant', { question, lang, page }).
@Injectable({ providedIn: 'root' })
export class AssistantService {
  private readonly i18n = inject(I18nService);

  private readonly list = signal<ChatMessage[]>(restore());
  readonly messages = this.list.asReadonly();
  readonly typing = signal(false);
  readonly isEmpty = computed(() => this.list().length === 0);

  ask(question: string, page: string): void {
    const text = question.trim().slice(0, MAX_QUESTION_LENGTH);
    if (!text || this.typing()) return;

    this.push({ id: uid(), from: 'user', at: new Date().toISOString(), text });
    this.typing.set(true);

    const reply = answer(text, this.i18n.lang());
    // Petit délai proportionnel à la réponse : l'indicateur « écrit... » reste lisible.
    const words = [...reply.paragraphs, ...(reply.bullets ?? [])].join(' ').split(' ').length;
    const wait = Math.min(450 + words * 12, 1400);

    mockResponse(reply, wait, `POST /api/assistant?page=${page}`).subscribe({
      next: (r) => this.push({ id: uid(), from: 'bot', at: new Date().toISOString(), reply: r }),
      complete: () => this.typing.set(false),
      error: () => this.typing.set(false),
    });
  }

  rate(id: string, feedback: 'up' | 'down'): void {
    const current = this.list().find((m) => m.id === id);
    const next = current?.feedback === feedback ? undefined : feedback;
    this.list.update((list) => list.map((m) => (m.id === id ? { ...m, feedback: next } : m)));
    this.save();
    if (next) mockResponse({ ok: true }, 0, 'POST /api/assistant/feedback').subscribe();
  }

  reset(): void {
    this.list.set([]);
    this.typing.set(false);
    this.save();
  }

  private push(message: ChatMessage): void {
    this.list.update((list) => [...list, message].slice(-MAX_MESSAGES));
    this.save();
  }

  private save(): void {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(this.list()));
    } catch {
      // Stockage indisponible : la conversation reste en mémoire.
    }
  }
}

function restore(): ChatMessage[] {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ChatMessage[]) : [];
  } catch {
    return [];
  }
}

function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}
