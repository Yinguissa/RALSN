import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { injectCurrentMember } from '../../../../core/services/current-member';
import { EventsService } from '../../../../core/services/events.service';
import { QrBadge, Pagination } from '../../../../shared/components';
import { Pager } from '../../../../shared/utils';

@Component({
  selector: 'app-my-events-page',
  imports: [DatePipe, RouterLink, QrBadge, Pagination],
  template: `
    <header class="bo-page-head">
      <div>
        <h1>Mes événements</h1>
        <p>Vos inscriptions et vos badges d'entrée.</p>
      </div>
      <a class="btn btn--outline btn--sm" routerLink="/evenements">Tout l'agenda</a>
    </header>

    <h2 style="font-size: 1.1rem">Mes inscriptions</h2>
    <div class="bo-grid bo-grid--2" style="margin-bottom: 36px">
      @for (e of mine(); track e.slug) {
        <div class="bo-card row" style="flex-wrap: nowrap; align-items: flex-start">
          <app-qr-badge [value]="member().number + e.slug" [size]="92" />
          <div style="flex: 1">
            <span class="tag">{{ e.type }}</span>
            <h3 style="margin: 8px 0 4px">{{ e.title }}</h3>
            <p class="small muted" style="margin: 0 0 12px">{{ e.date | date: 'EEEE d MMMM y' }}, {{ e.place }}</p>
            <div class="row">
              <a class="btn btn--outline btn--sm" [href]="events.calendarFile(e)" [download]="e.slug + '.ics'">Agenda</a>
              <button class="btn btn--danger btn--sm" type="button" (click)="events.unregister(e.slug).subscribe()">Annuler</button>
            </div>
          </div>
        </div>
      } @empty {
        <div class="bo-card empty" style="grid-column: 1 / -1">
          <strong>Aucune inscription</strong>
          Choisissez un événement ci-dessous.
        </div>
      }
    </div>

    <h2 style="font-size: 1.1rem">À venir</h2>
    <div class="bo-card">
      <ul class="list">
        @for (e of pager.items(); track e.slug) {
          <li>
            <span class="date-box date-box--light"><small>{{ e.date | date: 'MMM' }}</small><strong>{{ e.date | date: 'd' }}</strong></span>
            <div class="list-body">
              <strong>{{ e.title }}</strong>
              <span>{{ e.place }}, {{ e.time }}</span>
            </div>
            <button class="btn btn--dark btn--sm" type="button" (click)="events.register(e.slug).subscribe()">S'inscrire</button>
          </li>
        } @empty {
          <li class="small muted">Vous êtes inscrit à tous les événements à venir.</li>
        }
      </ul>
      <app-pagination [pager]="pager" />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyEventsPage {
  protected readonly events = inject(EventsService);
  protected readonly member = injectCurrentMember();
  private readonly upcoming = toSignal(this.events.upcoming(), { initialValue: [] });
  protected readonly mine = computed(() => this.upcoming().filter((e) => this.events.registrations().includes(e.slug)));
  protected readonly others = computed(() => this.upcoming().filter((e) => !this.events.registrations().includes(e.slug)));
  protected readonly pager = new Pager(this.others, 6);
}
