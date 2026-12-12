import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { CommissionSpaceService } from '../../../../core/services/commission-space.service';
import { ContentService } from '../../../../core/services/content.service';
import { injectCurrentMember } from '../../../../core/services/current-member';
import { MembersService } from '../../../../core/services/members.service';
import { Icon } from '../../../../shared/components';
import { AgoPipe } from '../../components/ago.pipe';
import { MemberAvatar } from '../../components/member-avatar';
import { Watermark } from '../../components/watermark';

type Tab = 'discussion' | 'documents' | 'reunions' | 'membres';

// Espace d'échange d'une commission : discussion, documents, réunions, membres.
@Component({
  selector: 'app-commission-space-page',
  imports: [RouterLink, DatePipe, Icon, MemberAvatar, Watermark, AgoPipe],
  templateUrl: './commission-space.html',
  styleUrl: './commission-space.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommissionSpacePage {
  private readonly content = inject(ContentService);
  private readonly membersService = inject(MembersService);
  protected readonly space = inject(CommissionSpaceService);
  protected readonly member = injectCurrentMember();
  readonly slug = input.required<string>();

  private readonly poles = toSignal(this.content.poles(), { initialValue: [] });
  private readonly resources = toSignal(this.content.resources(), { initialValue: [] });

  protected readonly index = computed(() => this.poles().findIndex((p) => p.slug === this.slug()));
  protected readonly pole = computed(() => this.poles()[this.index()]);
  protected readonly number = computed(() => String(this.index() + 1).padStart(2, '0'));
  protected readonly joined = computed(() => this.member().poles.includes(this.slug()));

  protected readonly tab = signal<Tab>('discussion');
  protected readonly draft = signal('');
  protected readonly replyTo = signal('');
  protected readonly replyDraft = signal('');

  /** Messages non lus à l'ouverture : ils gardent la mention « Nouveau » pendant la visite. */
  private readonly freshIds = signal<string[]>([]);

  protected readonly messages = computed(() =>
    this.space.messages(this.slug()).map((m) => ({
      ...m,
      author: this.membersService.byId(m.authorId),
      fresh: this.freshIds().includes(m.id),
      liked: m.likes.includes(this.member().id),
      replies: (m.replies ?? []).map((r) => ({ ...r, author: this.membersService.byId(r.authorId) })),
    })),
  );
  protected readonly unreadCount = computed(() => this.freshIds().length);

  protected readonly members = computed(() =>
    this.membersService.members().filter((m) => m.poles.includes(this.slug()) && m.status === 'actif'),
  );
  protected readonly documents = computed(() => {
    const p = this.pole();
    if (!p) return [];
    const linked = this.resources().filter((r) => r.pole === p.slug);
    const fromProductions = p.productions
      .filter((title) => !linked.some((r) => r.title === title))
      .map((title, i) => ({ id: `${p.slug}-${i}`, title, type: 'PDF' as const, category: 'Production', size: '—', date: '2026-12-01' }));
    return [...linked, ...fromProductions];
  });
  protected readonly meetings = computed(() =>
    this.space.meetings().filter((m) => m.pole === this.slug()).sort((a, b) => a.at.localeCompare(b.at)),
  );
  protected readonly next = computed(() => this.space.nextMeeting(this.slug()));

  constructor() {
    // À l'ouverture : on note les messages nouveaux, puis on les marque comme lus.
    effect(() => {
      const slug = this.slug();
      if (!this.joined()) return;
      untracked(() => {
        this.freshIds.set(this.space.messages(slug).filter((m) => this.space.isUnread(m.id)).map((m) => m.id));
        this.space.markRead(slug);
      });
    });
  }

  publish() {
    const text = this.draft().trim();
    if (!text) return;
    this.space.post(this.slug(), this.member().id, text).subscribe();
    this.draft.set('');
  }

  sendReply(id: string) {
    const text = this.replyDraft().trim();
    if (!text) return;
    this.space.reply(id, this.member().id, text).subscribe();
    this.replyDraft.set('');
    this.replyTo.set('');
  }

  join() {
    const m = this.member();
    this.membersService.update(m.id, { poles: [...m.poles, this.slug()] }).subscribe(() => this.space.reload());
  }

  /** Fichier .ics pour ajouter une réunion à son agenda. */
  ics(m: { title: string; at: string; place: string }) {
    const d = (iso: string) => iso.replace(/[-:]/g, '').slice(0, 15) + '00';
    const end = new Date(new Date(m.at).getTime() + 90 * 60_000).toISOString();
    const body = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      `DTSTART:${d(m.at)}`,
      `DTEND:${d(end)}`,
      `SUMMARY:${m.title} (RALSN)`,
      `LOCATION:${m.place}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\n');
    return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(body);
  }
}
