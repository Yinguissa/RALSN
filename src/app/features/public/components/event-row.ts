import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EventItem } from '../../../core/models';

@Component({
  selector: 'app-event-row',
  imports: [RouterLink, DatePipe],
  template: `
    <a class="event" [routerLink]="['/evenements', event().slug]">
      <span class="date-box">
        <small>{{ event().date | date: 'MMM' }}</small>
        <strong>{{ event().date | date: 'd' }}</strong>
      </span>
      <div class="body">
        <div class="row">
          <span class="tag">{{ event().type }}</span>
          @if (event().membersOnly) {
            <span class="tag tag--dark">Membres</span>
          }
        </div>
        <h3>{{ event().title }}</h3>
        <p>{{ event().date | date: 'EEEE d MMMM y' }}, {{ event().time }}. {{ event().place }}</p>
      </div>
      <span class="btn btn--outline btn--sm more">Voir</span>
    </a>
  `,
  styles: `
    .event {
      display: flex;
      gap: 18px;
      align-items: flex-start;
      padding: 20px;
      background: var(--white);
      border-radius: var(--radius-md);
      border: 1px solid var(--line);
      text-decoration: none;
      &:hover {
        border-color: var(--ink);
      }
    }
    .body {
      flex: 1;
      min-width: 0;
    }
    h3 {
      margin: 10px 0 4px;
    }
    p {
      margin: 0;
      font-size: 0.88rem;
      color: var(--muted);
    }
    .more {
      display: none;
      align-self: center;
    }
    @media (min-width: 900px) {
      .more {
        display: inline-flex;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EventRow {
  readonly event = input.required<EventItem>();
}
