import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { ACTIVITIES, BOARD, KEY_FIGURES, NEWS, PARTNERS, RESOURCES } from '../data/content.data';
import { POLES } from '../data/poles.data';
import { mockResponse } from './mock-api';

// Contenus éditoriaux : pôles, actualités, ressources, bureau, partenaires.
@Injectable({ providedIn: 'root' })
export class ContentService {
  keyFigures() {
    return mockResponse(KEY_FIGURES, 0);
  }

  poles() {
    return mockResponse(POLES, 0);
  }

  pole(slug: string) {
    return this.poles().pipe(map((list) => list.find((p) => p.slug === slug) ?? null));
  }

  news() {
    return mockResponse(NEWS);
  }

  article(slug: string) {
    return this.news().pipe(map((list) => list.find((n) => n.slug === slug) ?? null));
  }

  resources() {
    return mockResponse(RESOURCES);
  }

  board() {
    return mockResponse(BOARD, 0);
  }

  partners() {
    return mockResponse(PARTNERS, 0);
  }

  activities() {
    return mockResponse(ACTIVITIES);
  }

  sendContact(message: { name: string; email: string; subject: string; body: string }) {
    return mockResponse({ sent: !!message.email }, 400);
  }

  sendPartnerRequest(data: Record<string, string>) {
    return mockResponse({ sent: !!data['email'] }, 400);
  }
}
