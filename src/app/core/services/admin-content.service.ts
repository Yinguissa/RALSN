import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, tap } from 'rxjs';
import { EventItem, GalleryAlbum, NewsItem, Partner, ResourceItem } from '../models';
import { api, mediaUrl } from './api';
import { ContentService } from './content.service';
import { EventsService } from './events.service';

export interface NewsInput {
  title: string;
  category: string;
  excerpt: string;
  body: string;
  tone: '' | 'green' | 'gold';
  publish: boolean;
  /** Lien YouTube (facultatif). */
  video?: string;
}

export interface AlbumInput {
  title: string;
  date: string;
  place: string;
  summary: string;
  published: boolean;
  video?: string;
}

export interface PartnerRequest {
  id: string;
  organization: string;
  name: string;
  email: string;
  tier: string;
  message?: string;
  date: string;
  status: 'NOUVELLE' | 'CONTACTEE' | 'CONVERTIE' | 'DECLINEE';
}

export interface AdminAccount {
  id: string;
  name: string;
  email: string;
  role: string;
  lastLogin?: string;
}

export interface Attendee {
  id: string;
  name: string;
  organization: string;
  present: boolean;
}

// Back-office : tout ce qui modifie le site public. Chaque modification vide le cache des pages publiques concernées.
@Injectable({ providedIn: 'root' })
export class AdminContentService {
  private readonly http = inject(HttpClient);
  private readonly content = inject(ContentService);
  private readonly events = inject(EventsService);

  // Actualités
  news() {
    return this.http.get<NewsItem[]>(api('/admin/news')).pipe(map((l) => l.map((n) => ({ ...n, image: mediaUrl(n.image), imageThumb: mediaUrl(n.imageThumb) }))));
  }
  createNews(input: NewsInput) {
    return this.http.post<NewsItem>(api('/admin/news'), input).pipe(tap(() => this.content.refresh('/news')));
  }
  updateNews(id: string, input: NewsInput) {
    return this.http.put<NewsItem>(api(`/admin/news/${id}`), input).pipe(tap(() => this.content.refresh('/news')));
  }
  newsCover(id: string, file: File) {
    return this.http.post<NewsItem>(api(`/admin/news/${id}/cover`), form({ file })).pipe(tap(() => this.content.refresh('/news')));
  }
  removeNews(id: string) {
    return this.http.delete(api(`/admin/news/${id}`)).pipe(tap(() => this.content.refresh('/news')));
  }

  // Documents
  uploadResource(file: File, fields: Record<string, string>) {
    return this.http.post<ResourceItem>(api('/admin/resources'), form({ file, ...fields }));
  }
  removeResource(id: string) {
    return this.http.delete(api(`/admin/resources/${id}`));
  }

  // Galerie
  albums() {
    return this.http.get<GalleryAlbum[]>(api('/admin/gallery')).pipe(map((l) => l.map(albumMedia)));
  }
  createAlbum(input: AlbumInput) {
    return this.http.post<GalleryAlbum>(api('/admin/gallery'), input).pipe(map(albumMedia), tap(() => this.content.refresh('/gallery')));
  }
  updateAlbum(slug: string, input: AlbumInput) {
    return this.http.put<GalleryAlbum>(api(`/admin/gallery/${slug}`), input).pipe(map(albumMedia), tap(() => this.content.refresh('/gallery')));
  }
  addPhotos(slug: string, files: File[]) {
    const data = new FormData();
    files.forEach((f) => data.append('files', f, f.name));
    return this.http.post<GalleryAlbum>(api(`/admin/gallery/${slug}/photos`), data).pipe(map(albumMedia), tap(() => this.content.refresh('/gallery')));
  }
  setCover(slug: string, photoId: string) {
    return this.http.patch<GalleryAlbum>(api(`/admin/gallery/${slug}/cover/${photoId}`), {}).pipe(map(albumMedia), tap(() => this.content.refresh('/gallery')));
  }
  removePhoto(id: string) {
    return this.http.delete(api(`/admin/gallery/photos/${id}`)).pipe(tap(() => this.content.refresh('/gallery')));
  }
  removeAlbum(slug: string) {
    return this.http.delete(api(`/admin/gallery/${slug}`)).pipe(tap(() => this.content.refresh('/gallery')));
  }

  // Événements
  allEvents() {
    return this.http.get<EventItem[]>(api('/admin/events'));
  }
  createEvent(input: Partial<EventItem>) {
    return this.http.post<EventItem>(api('/admin/events'), input).pipe(tap(() => this.events.refresh()));
  }
  cancelEvent(slug: string) {
    return this.http.delete(api(`/admin/events/${slug}`)).pipe(tap(() => this.events.refresh()));
  }
  attendees(slug: string) {
    return this.http.get<Attendee[]>(api(`/admin/events/${slug}/registrations`));
  }
  checkin(id: string) {
    return this.http.post<{ present: boolean }>(api(`/admin/events/registrations/${id}/checkin`), {});
  }

  // Partenaires
  partners() {
    return this.http.get<Partner[]>(api('/admin/partners')).pipe(map((l) => l.map((p) => ({ ...p, logo: mediaUrl(p.logo) }))));
  }
  savePartner(input: { name: string; tier: string; url?: string; active?: boolean }, id?: string) {
    const req = id ? this.http.put<Partner>(api(`/admin/partners/${id}`), input) : this.http.post<Partner>(api('/admin/partners'), input);
    return req.pipe(tap(() => this.content.refresh('/partners')));
  }
  partnerLogo(id: string, file: File) {
    return this.http.post<Partner>(api(`/admin/partners/${id}/logo`), form({ file })).pipe(tap(() => this.content.refresh('/partners')));
  }
  removePartner(id: string) {
    return this.http.delete(api(`/admin/partners/${id}`)).pipe(tap(() => this.content.refresh('/partners')));
  }
  partnerRequests() {
    return this.http.get<PartnerRequest[]>(api('/admin/partner-requests'));
  }
  markPartnerRequest(id: string, status: PartnerRequest['status']) {
    return this.http.patch(api(`/admin/partner-requests/${id}`), { status });
  }

  // Comptes et rôles
  accounts() {
    return this.http.get<AdminAccount[]>(api('/admin/accounts'));
  }
  /** Ajoute un administrateur : invitation par e-mail, ou rôle donné à un compte existant (membre). */
  inviteAdmin(input: { email: string; firstName: string; lastName: string; role: string }) {
    return this.http.post<AdminAccount>(api('/admin/accounts'), input);
  }

  setRole(id: string, role: string) {
    return this.http.put(api(`/admin/accounts/${id}/role`), { role });
  }
}

function form(fields: Record<string, string | File>): FormData {
  const data = new FormData();
  for (const [k, v] of Object.entries(fields)) if (v !== undefined && v !== null) data.append(k, v);
  return data;
}

function albumMedia(a: GalleryAlbum): GalleryAlbum {
  return { ...a, photos: a.photos.map((p) => ({ ...p, src: mediaUrl(p.src)!, thumb: mediaUrl(p.thumb) })) };
}
