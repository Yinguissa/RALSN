import { ConfirmService } from '../../../../shared/components/confirm-dialog';
import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { EventItem } from '../../../../core/models';
import { AdminContentService, Attendee } from '../../../../core/services/admin-content.service';
import { errorMessage } from '../../../../core/services/api';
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
  private readonly dlg = inject(ConfirmService);
  private readonly admin = inject(AdminContentService);
  protected readonly events = signal<EventItem[]>([]);
  protected readonly pager = new Pager(this.events, 8);
  protected readonly showForm = signal(false);
  protected readonly checkinFor = signal<EventItem | null>(null);
  protected readonly attendees = signal<Attendee[]>([]);
  protected readonly presentCount = computed(() => this.attendees().filter((a) => a.present).length);
  protected readonly error = signal('');
  protected readonly saving = signal(false);
  protected readonly types: EventItem['type'][] = ['Assemblée générale', 'Forum', 'Webinaire', 'Atelier', 'Session du bureau'];

  protected readonly form = inject(FormBuilder).nonNullable.group({
    title: ['', Validators.required],
    type: this.types[2] as EventItem['type'],
    date: ['', Validators.required],
    time: ['09:00'],
    place: ['', Validators.required],
    seats: [100],
    membersOnly: [false],
    summary: [''],
  });

  constructor() {
    this.load();
  }

  private load() {
    this.admin.allEvents().subscribe((list) => this.events.set(list.filter((e) => e.status !== 'ANNULE')));
  }

  create() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.error.set('');
    this.admin.createEvent(this.form.getRawValue()).subscribe({
      next: () => {
        this.saving.set(false);
        this.form.reset();
        this.showForm.set(false);
        this.load();
      },
      error: (e) => {
        this.saving.set(false);
        this.error.set(errorMessage(e));
      },
    });
  }

  async cancel(e: EventItem) {
    if (!(await this.dlg.ask({ title: `Annuler « ${e.title} » ?`, message: 'L’événement disparaîtra du site public. Les inscrits ne seront plus attendus.', confirmLabel: 'Annuler l’événement', tone: 'danger', icon: 'calendar' }))) return;
    this.admin.cancelEvent(e.slug).subscribe(() => this.load());
  }

  openCheckin(e: EventItem) {
    this.attendees.set([]);
    this.checkinFor.set(e);
    this.admin.attendees(e.slug).subscribe((list) => this.attendees.set(list));
  }

  toggleCheck(a: Attendee) {
    this.attendees.update((list) => list.map((x) => (x.id === a.id ? { ...x, present: !x.present } : x)));
    this.admin.checkin(a.id).subscribe({
      next: (r) => this.attendees.update((list) => list.map((x) => (x.id === a.id ? { ...x, present: r.present } : x))),
    });
  }

  protected isPast(e: EventItem) {
    return new Date(e.date).getTime() < Date.now();
  }
}
