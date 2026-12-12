import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { CommissionSpaceService } from '../../../../core/services/commission-space.service';
import { ContentService } from '../../../../core/services/content.service';
import { injectCurrentMember } from '../../../../core/services/current-member';
import { MembersService } from '../../../../core/services/members.service';
import { Icon } from '../../../../shared/components';
import { Reveal } from '../../../../shared/directives';
import { MemberAvatar } from '../../components/member-avatar';

// Mes commissions : rejoindre, quitter, ouvrir l'espace d'échange.
@Component({
  selector: 'app-my-commissions-page',
  imports: [RouterLink, DatePipe, Icon, Reveal, MemberAvatar],
  templateUrl: './my-commissions.html',
  styleUrl: './my-commissions.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyCommissionsPage {
  private readonly content = inject(ContentService);
  private readonly membersService = inject(MembersService);
  private readonly space = inject(CommissionSpaceService);
  protected readonly member = injectCurrentMember();
  private readonly poles = toSignal(this.content.poles(), { initialValue: [] });

  /** Commission dont on confirme le départ. */
  protected readonly leaving = signal('');
  protected readonly toast = signal('');

  protected readonly list = computed(() => {
    const mine = this.member().poles;
    return this.poles()
      .map((p, i) => ({
        ...p,
        number: String(i + 1).padStart(2, '0'),
        joined: mine.includes(p.slug),
        unread: this.space.unread()[p.slug] ?? 0,
        next: this.space.nextMeeting(p.slug),
        people: this.membersService.members().filter((m) => m.poles.includes(p.slug) && m.status === 'actif'),
      }))
      .sort((a, b) => Number(b.joined) - Number(a.joined));
  });
  protected readonly joinedCount = computed(() => this.member().poles.length);

  join(slug: string, name: string) {
    const m = this.member();
    this.membersService.update(m.id, { poles: [...m.poles, slug] }).subscribe(() => this.space.reload());
    this.flash(`Bienvenue dans la commission ${name}.`);
  }

  leave(slug: string, name: string) {
    const m = this.member();
    this.membersService.update(m.id, { poles: m.poles.filter((p) => p !== slug) }).subscribe(() => this.space.reload());
    this.leaving.set('');
    this.flash(`Vous avez quitté la commission ${name}.`);
  }

  private flash(text: string) {
    this.toast.set(text);
    setTimeout(() => this.toast.set(''), 3500);
  }
}
