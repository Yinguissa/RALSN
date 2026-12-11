import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { CATEGORY_LABELS, FEE_LABELS } from '../../../../core/models/labels';
import { CommissionSpaceService } from '../../../../core/services/commission-space.service';
import { ContentService } from '../../../../core/services/content.service';
import { injectCurrentMember } from '../../../../core/services/current-member';
import { EventsService } from '../../../../core/services/events.service';
import { MembersService } from '../../../../core/services/members.service';
import { Icon, QrBadge } from '../../../../shared/components';
import { CountUp, Reveal } from '../../../../shared/directives';
import { AgoPipe } from '../../components/ago.pipe';
import { MemberAvatar } from '../../components/member-avatar';
import { profileScore, profileSteps } from '../../components/profile-completion';

@Component({
  selector: 'app-member-dashboard-page',
  imports: [RouterLink, DatePipe, Icon, QrBadge, CountUp, Reveal, MemberAvatar, AgoPipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberDashboardPage {
  private readonly content = inject(ContentService);
  private readonly space = inject(CommissionSpaceService);
  private readonly membersService = inject(MembersService);
  protected readonly events = inject(EventsService);
  protected readonly member = injectCurrentMember();
  protected readonly categories = CATEGORY_LABELS;
  protected readonly fees = FEE_LABELS;
  protected readonly today = new Date();
  protected readonly rays = Array.from({ length: 24 }, (_, i) => i * 15);

  protected readonly greeting = computed(() => {
    const h = this.today.getHours();
    return h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir';
  });

  private readonly poles = toSignal(this.content.poles(), { initialValue: [] });
  protected readonly myCommissions = computed(() =>
    this.poles()
      .filter((p) => this.member().poles.includes(p.slug))
      .map((p) => ({
        ...p,
        unread: this.space.unread()[p.slug] ?? 0,
        next: this.space.nextMeeting(p.slug),
        count: this.membersService.members().filter((m) => m.status === 'actif' && m.poles.includes(p.slug)).length,
      })),
  );
  protected readonly unreadTotal = computed(() => this.space.unreadFor(this.member().poles));

  private readonly upcoming = toSignal(this.events.upcoming(), { initialValue: [] });
  protected readonly nextEvents = computed(() => this.upcoming().slice(0, 3));
  protected readonly badgeEvent = computed(() => this.upcoming().find((e) => this.events.registrations().includes(e.slug)));

  private readonly resources = toSignal(this.content.resources(), { initialValue: [] });
  protected readonly recentDocs = computed(() =>
    this.resources()
      .filter((r) => r.access === 'membres')
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 3),
  );

  /** Derniers messages dans les commissions du membre. */
  protected readonly feed = computed(() =>
    this.member()
      .poles.flatMap((p) => this.space.messages(p))
      .sort((a, b) => b.at.localeCompare(a.at))
      .slice(0, 4)
      .map((m) => ({
        ...m,
        author: this.membersService.byId(m.authorId),
        pole: this.poles().find((p) => p.slug === m.pole),
        unread: this.space.isUnread(m.id),
      })),
  );

  private readonly active = computed(() => this.membersService.members().filter((m) => m.status === 'actif'));
  protected readonly stats = computed(() => ({
    members: this.active().length,
    countries: new Set(this.active().map((m) => m.country)).size,
    commissions: this.poles().length,
    events: this.upcoming().length,
  }));
  protected readonly faces = computed(() => this.active().filter((m) => m.id !== this.member().id).slice(0, 6));

  protected readonly steps = computed(() => profileSteps(this.member()));
  protected readonly score = computed(() => profileScore(this.member()));
  /** Périmètre du cercle de progression (r = 26). */
  protected readonly ring = 2 * Math.PI * 26;
}
