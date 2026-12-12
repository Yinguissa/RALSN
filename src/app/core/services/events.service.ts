import { HttpClient } from '@angular/common/http';
import { Injectable, effect, inject, signal, untracked } from '@angular/core';
import { Observable, map, shareReplay, tap } from 'rxjs';
import { EventItem } from '../models';
import { api } from './api';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class EventsService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly registered = signal<string[]>([]);
  readonly registrations = this.registered.asReadonly();
  private cache: Observable<EventItem[]> | null = null;

  constructor() {
    effect(() => {
      const user = this.auth.user();
      untracked(() => {
        if (!user?.memberId) return this.registered.set([]);
        this.http.get<string[]>(api('/me/registrations')).subscribe((slugs) => this.registered.set(slugs));
      });
    });
  }

  list() {
    this.cache ??= this.http.get<EventItem[]>(api('/events')).pipe(shareReplay({ bufferSize: 1, refCount: false }));
    return this.cache;
  }

  /** À appeler après une modification dans le back-office. */
  refresh() {
    this.cache = null;
  }

  upcoming() {
    const now = Date.now();
    return this.list().pipe(
      map((list) =>
        list
          .filter((e) => new Date(e.endDate ?? e.date).getTime() >= now)
          .sort((a, b) => a.date.localeCompare(b.date)),
      ),
    );
  }

  bySlug(slug: string) {
    return this.list().pipe(map((list) => list.find((e) => e.slug === slug) ?? null));
  }

  isRegistered(slug: string): boolean {
    return this.registered().includes(slug);
  }

  register(slug: string) {
    return this.http.post<{ ok: boolean; waitingList: boolean }>(api(`/events/${slug}/registrations`), {}).pipe(
      tap(() => {
        if (!this.isRegistered(slug)) this.registered.update((list) => [...list, slug]);
        this.refresh();
      }),
    );
  }

  unregister(slug: string) {
    return this.http.delete<{ ok: boolean }>(api(`/events/${slug}/registrations`)).pipe(
      tap(() => {
        this.registered.update((list) => list.filter((s) => s !== slug));
        this.refresh();
      }),
    );
  }

  // Fichier .ics pour ajouter l'événement à un agenda.
  calendarFile(event: EventItem): string {
    const fmt = (d: string) => d.replace(/[-:]/g, '').slice(0, 15);
    const end = event.endDate ?? event.date.replace(/T\d\d/, 'T18');
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      `DTSTART:${fmt(event.date)}`,
      `DTEND:${fmt(end)}`,
      `SUMMARY:${event.title}`,
      `LOCATION:${event.place}`,
      `DESCRIPTION:${event.summary}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
  }
}
