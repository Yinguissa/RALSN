import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, of, shareReplay } from 'rxjs';
import { Activity, BoardSeat, GalleryAlbum, NewsItem, Partner, Pole, ResourceItem } from '../models';
import { api, mediaUrl } from './api';

export interface KeyFigures {
  countries: number;
  members: number;
  subRegions: number;
  boardSeats: number;
}

// Contenus éditoriaux : commissions (pôles), galerie, actualités, ressources, bureau, partenaires.
// Les listes publiques sont gardées en mémoire le temps de la visite : une page déjà vue s'affiche aussitôt.
@Injectable({ providedIn: 'root' })
export class ContentService {
  private readonly http = inject(HttpClient);
  private readonly cache = new Map<string, Observable<unknown>>();

  /** GET mis en cache pour la session ; refresh() vide le cache après une modification dans le back-office. */
  private cached<T>(path: string, transform: (v: T) => T = (v) => v): Observable<T> {
    if (!this.cache.has(path)) {
      this.cache.set(path, this.http.get<T>(api(path)).pipe(map(transform), shareReplay({ bufferSize: 1, refCount: false })));
    }
    return this.cache.get(path) as Observable<T>;
  }

  refresh(path?: string) {
    if (path) this.cache.delete(path);
    else this.cache.clear();
  }

  keyFigures() {
    return this.cached<KeyFigures>('/key-figures');
  }

  poles() {
    return this.cached<Pole[]>('/poles', (list) => list.map((p) => ({ ...p, image: mediaUrl(p.image) })));
  }

  pole(slug: string) {
    return this.poles().pipe(map((list) => list.find((p) => p.slug === slug) ?? null));
  }

  albums() {
    return this.cached<GalleryAlbum[]>('/gallery', (list) =>
      list.map((a) => ({ ...a, photos: a.photos.map((p) => ({ ...p, src: mediaUrl(p.src)!, thumb: mediaUrl(p.thumb) })) })),
    );
  }

  album(slug: string) {
    return this.albums().pipe(map((list) => list.find((a) => a.slug === slug) ?? null));
  }

  news() {
    return this.cached<NewsItem[]>('/news', (list) => list.map((n) => ({ ...n, image: mediaUrl(n.image), imageThumb: mediaUrl(n.imageThumb) })));
  }

  article(slug: string) {
    return this.news().pipe(map((list) => list.find((n) => n.slug === slug) ?? null));
  }

  /** Pas de cache : la liste dépend de la personne connectée (documents de ses commissions). */
  resources() {
    return this.http.get<ResourceItem[]>(api('/resources'));
  }

  /**
   * Ouvre un document. Les documents publics ont une adresse directe ;
   * les documents réservés sont lus avec le jeton de la personne connectée, puis ouverts dans un nouvel onglet.
   */
  download(resource: ResourceItem) {
    const url = resource.url ?? '';
    if (!url.startsWith('/api/')) {
      window.open(mediaUrl(url), '_blank', 'noopener');
      return;
    }
    const tab = window.open('', '_blank');
    this.http.get(api(url.slice(4)), { responseType: 'blob' }).subscribe({
      next: (blob) => {
        const href = URL.createObjectURL(blob);
        if (tab) tab.location.href = href;
        else window.location.href = href;
        setTimeout(() => URL.revokeObjectURL(href), 60_000);
      },
      error: () => {
        tab?.close();
        alert('Ce document n’est pas disponible pour le moment.');
      },
    });
  }

  board() {
    return this.cached<BoardSeat[]>('/board');
  }

  partners() {
    return this.cached<Partner[]>('/partners', (list) => list.map((p) => ({ ...p, logo: mediaUrl(p.logo) })));
  }

  /** Fil d'activité du tableau de bord : construit à partir des espaces de commission (voir CommissionSpaceService). */
  activities(): Observable<Activity[]> {
    return of([]);
  }

  sendContact(message: { name: string; email: string; subject: string; body: string }) {
    return this.http.post<{ sent: boolean }>(api('/contact'), message);
  }

  sendPartnerRequest(data: Record<string, string>) {
    return this.http.post<{ sent: boolean }>(api('/partners/requests'), data);
  }
}
