import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { AuthService } from '../../../../core/services/auth.service';
import { EventsService } from '../../../../core/services/events.service';
import { Countdown, Icon } from '../../../../shared/components';

@Component({
  selector: 'app-event-detail-page',
  imports: [RouterLink, DatePipe, Icon, Countdown],
  templateUrl: './event-detail.html',
  styleUrl: './event-detail.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EventDetailPage {
  protected readonly events = inject(EventsService);
  protected readonly auth = inject(AuthService);
  readonly slug = input.required<string>();

  protected readonly event = toSignal(
    toObservable(this.slug).pipe(switchMap((slug) => this.events.bySlug(slug))),
  );
  protected readonly isPast = computed(() => {
    const e = this.event();
    return !!e && new Date(e.date).getTime() < Date.now();
  });
  protected readonly registered = computed(() => this.events.registrations().includes(this.slug()));
  protected readonly calendarUrl = computed(() => {
    const e = this.event();
    return e ? this.events.calendarFile(e) : '';
  });

  // Formulaire d'inscription pour les visiteurs non connectés.
  protected readonly showForm = signal(false);
  protected readonly guestDone = signal(false);
  protected readonly guest = { name: '', email: '', country: '' };

  register() {
    if (this.auth.isLoggedIn()) {
      this.events.register(this.slug()).subscribe();
    } else {
      this.showForm.set(true);
    }
  }

  submitGuest() {
    if (!this.guest.name || !this.guest.email.includes('@')) return;
    this.events.register(this.slug()).subscribe(() => {
      this.guestDone.set(true);
      this.showForm.set(false);
    });
  }
}
