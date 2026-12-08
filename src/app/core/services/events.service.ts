import { Injectable, signal } from '@angular/core';
import { map } from 'rxjs';
import { EVENTS } from '../data/events.data';
import { EventItem } from '../models';
import { mockResponse, readStore, writeStore } from './mock-api';

const REG_KEY = 'ralsn.registrations';

@Injectable({ providedIn: 'root' })
export class EventsService {
  private readonly registered = signal<string[]>(
    readStore(REG_KEY, ['lancement-officiel-2027']),
  );
  readonly registrations = this.registered.asReadonly();

  list() {
    return mockResponse(EVENTS, 0, 'GET /api/events');
  }

  upcoming() {
    const now = Date.now();
    return this.list().pipe(
      map((list) =>
        list
          .filter((e) => new Date(e.date).getTime() >= now)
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
    if (!this.isRegistered(slug)) {
      this.registered.update((list) => [...list, slug]);
      writeStore(REG_KEY, this.registered());
    }
    return mockResponse({ ok: true }, 300, 'POST /api/events/:slug/registrations');
  }

  unregister(slug: string) {
    this.registered.update((list) => list.filter((s) => s !== slug));
    writeStore(REG_KEY, this.registered());
    return mockResponse({ ok: true }, 200, 'DELETE /api/events/:slug/registrations');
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
