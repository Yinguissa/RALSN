import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NotificationsService } from '../../../../core/services/notifications.service';
import { Pagination } from '../../../../shared/components';
import { Pager } from '../../../../shared/utils';

@Component({
  selector: 'app-notifications-page',
  imports: [DatePipe, Pagination],
  template: `
    <header class="bo-page-head">
      <div>
        <h1>Notifications</h1>
        <p>{{ service.unread() }} non lues</p>
      </div>
      <button class="btn btn--outline btn--sm" type="button" (click)="service.markAllRead()" [disabled]="!service.unread()">
        Tout marquer comme lu
      </button>
    </header>
    <div class="bo-card">
      <ul class="list">
        @for (n of pager.items(); track n.id) {
          <li>
            <span class="unread" [class.is-on]="!n.read"></span>
            <div class="list-body">
              <strong [style.font-weight]="n.read ? 400 : 600">{{ n.text }}</strong>
              <span>{{ n.date | date: 'd MMMM y' }}</span>
            </div>
          </li>
        }
      </ul>
      <app-pagination [pager]="pager" />
    </div>
  `,
  styles: `
    .unread {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--line);
      flex-shrink: 0;
    }
    .is-on {
      background: var(--green);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationsPage {
  protected readonly service = inject(NotificationsService);
  protected readonly pager = new Pager(this.service.items, 8);
}
