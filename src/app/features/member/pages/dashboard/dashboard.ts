import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { CATEGORY_LABELS, FEE_LABELS } from '../../../../core/models/labels';
import { ContentService } from '../../../../core/services/content.service';
import { injectCurrentMember } from '../../../../core/services/current-member';
import { EventsService } from '../../../../core/services/events.service';
import { NotificationsService } from '../../../../core/services/notifications.service';
import { Icon, QrBadge } from '../../../../shared/components';

@Component({
  selector: 'app-member-dashboard-page',
  imports: [RouterLink, DatePipe, Icon, QrBadge],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberDashboardPage {
  private readonly content = inject(ContentService);
  protected readonly events = inject(EventsService);
  protected readonly notifications = inject(NotificationsService);
  protected readonly member = injectCurrentMember();
  protected readonly categories = CATEGORY_LABELS;
  protected readonly fees = FEE_LABELS;
  protected readonly today = new Date();

  protected readonly upcoming = toSignal(this.events.upcoming(), { initialValue: [] });
  protected readonly nextEvents = computed(() => this.upcoming().slice(0, 2));
  protected readonly activities = toSignal(this.content.activities(), { initialValue: [] });
  private readonly resources = toSignal(this.content.resources(), { initialValue: [] });
  protected readonly recentDocs = computed(() =>
    [...this.resources()].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3),
  );
  protected readonly badgeEvent = computed(() =>
    this.upcoming().find((e) => this.events.registrations().includes(e.slug)),
  );
}
