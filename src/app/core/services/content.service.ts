import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { ACTIVITIES, BOARD, KEY_FIGURES, NEWS, PARTNERS, RESOURCES } from '../data/content.data';
import { POLES } from '../data/poles.data';
import { ALBUMS } from '../data/gallery.data';
import { mockResponse } from './mock-api';

// Contenus éditoriaux : commissions (pôles), galerie, actualités, ressources, bureau, partenaires.
@Injectable({ providedIn: 'root' })
export class ContentService {
  keyFigures() {
    return mockResponse(KEY_FIGURES, 0, 'GET /api/key-figures');
  }

  poles() {
    return mockResponse(POLES, 0, 'GET /api/poles');
  }

  pole(slug: string) {
    return this.poles().pipe(map((list) => list.find((p) => p.slug === slug) ?? null));
  }

  albums() {
    return mockResponse(ALBUMS, 120, 'GET /api/gallery');
  }

  album(slug: string) {
    return this.albums().pipe(map((list) => list.find((a) => a.slug === slug) ?? null));
  }

  news() {
    return mockResponse(NEWS, 120, 'GET /api/news');
  }

  article(slug: string) {
    return this.news().pipe(map((list) => list.find((n) => n.slug === slug) ?? null));
  }

  resources() {
    return mockResponse(RESOURCES, 120, 'GET /api/resources');
  }

  board() {
    return mockResponse(BOARD, 0, 'GET /api/board');
  }

  partners() {
    return mockResponse(PARTNERS, 0, 'GET /api/partners');
  }

  activities() {
    return mockResponse(ACTIVITIES, 120, 'GET /api/activities');
  }

  sendContact(message: { name: string; email: string; subject: string; body: string }) {
    return mockResponse({ sent: !!message.email }, 400, 'POST /api/contact');
  }

  sendPartnerRequest(data: Record<string, string>) {
    return mockResponse({ sent: !!data['email'] }, 400, 'POST /api/partners/requests');
  }
}
