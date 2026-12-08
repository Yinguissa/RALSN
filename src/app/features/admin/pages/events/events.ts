import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { EventItem } from '../../../../core/models';
import { EventsService } from '../../../../core/services/events.service';
import { Icon, Pagination } from '../../../../shared/components';
import { Pager } from '../../../../shared/utils';

// Gestion des événements : liste, création, inscrits et pointage.
@Component({
  selector: 'app-admin-events-page',
  imports: [DatePipe, ReactiveFormsModule, Icon, Pagination],
  templateUrl: './events.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminEventsPage {
  private readonly loaded = toSignal(inject(EventsService).list(), { initialValue: [] });
  private readonly created = signal<EventItem[]>([]);
  protected readonly events = computed(() =>
    [...this.created(), ...this.loaded()].sort((a, b) => b.date.localeCompare(a.date)),
  );
  protected readonly pager = new Pager(this.events, 8);
  protected readonly showForm = signal(false);
  protected readonly checkinFor = signal<EventItem | null>(null);
  protected readonly checked = signal<Set<number>>(new Set());
  protected readonly attendees = ['Aminata Diallo', 'Kwame Mensah', 'Grace Wanjiru', 'Jean-Paul Mbarga', 'Thabo Nkosi', 'Aïcha Ben Salah'];
  protected readonly types: EventItem['type'][] = ['Assemblée générale', 'Forum', 'Webinaire', 'Atelier', 'Session du bureau'];

  protected readonly form = inject(FormBuilder).nonNullable.group({
    title: ['', Validators.required],
    type: this.types[2] as EventItem['type'],
    date: ['', Validators.required],
    time: ['09:00'],
    place: ['', Validators.required],
    seats: [100],
    membersOnly: [false],
  });

  create() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.created.update((list) => [
      {
        slug: 'nouveau-' + Date.now(),
        title: v.title,
        type: v.type,
        date: `${v.date}T${v.time}:00`,
        time: v.time,
        place: v.place,
        online: v.place.toLowerCase().includes('ligne'),
        summary: '',
        program: [],
        speakers: [],
        seats: v.seats,
        registered: 0,
        membersOnly: v.membersOnly,
      },
      ...list,
    ]);
    this.form.reset();
    this.showForm.set(false);
  }

  toggleCheck(i: number) {
    this.checked.update((set) => {
      const next = new Set(set);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  }

  protected isPast(e: EventItem) {
    return new Date(e.date).getTime() < Date.now();
  }
}
