import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ROLE_LABELS } from '../../../../core/models/labels';
import { errorMessage } from '../../../../core/services/api';
import {
  MessagingService,
  SalonAuthor,
  SalonMessage,
} from '../../../../core/services/messaging.service';
import { ConfirmService, Icon } from '../../../../shared/components';
import {
  avatarColor,
  AttachmentView,
  ChatComposer,
  ComposerValue,
  byDay,
  hhmm,
  initials,
} from '../../../../shared/components/chat';

// Salon du back-office : le fil de discussion commun aux comptes Super admin, Bureau et Éditeur
// (l'auditeur lit). Messages, fichiers et images ; rafraîchi toutes les 6 secondes.
@Component({
  selector: 'app-salon-page',
  imports: [Icon, ChatComposer, AttachmentView],
  templateUrl: './salon.html',
  styleUrl: './salon.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SalonPage {
  private readonly api = inject(MessagingService);
  private readonly confirm = inject(ConfirmService);
  private readonly composer = viewChild(ChatComposer);
  private readonly scroller = viewChild<ElementRef<HTMLElement>>('scroller');

  protected readonly roles: Record<string, string> = { ...ROLE_LABELS };
  protected readonly messages = signal<SalonMessage[]>([]);
  protected readonly participants = signal<SalonAuthor[]>([]);
  protected readonly canWrite = signal(false);
  protected readonly more = signal(false);
  protected readonly loading = signal(true);
  protected readonly loadingOlder = signal(false);
  protected readonly sending = signal(false);
  protected readonly error = signal('');
  protected readonly showPeople = signal(false);

  protected readonly initials = initials;
  protected readonly color = avatarColor;
  protected readonly hhmm = hhmm;
  protected readonly groups = computed(() => byDay(this.messages(), (m) => m.author.id));

  constructor() {
    this.load();
    const tick = setInterval(() => document.visibilityState === 'visible' && this.poll(), 6000);
    inject(DestroyRef).onDestroy(() => clearInterval(tick));
  }

  private load() {
    this.api.salon().subscribe({
      next: (p) => {
        this.messages.set(p.messages);
        this.participants.set(p.participants);
        this.canWrite.set(p.canWrite);
        this.more.set(p.more);
        this.loading.set(false);
        this.api.salonUnread.set(0);
        this.scrollDown(true);
      },
      error: (e) => {
        this.loading.set(false);
        this.error.set(errorMessage(e, 'Le salon n’a pas pu être chargé.'));
      },
    });
  }

  /** Nouveaux messages et messages retirés depuis le dernier passage. */
  private poll() {
    this.api.salon().subscribe({
      next: (p) => {
        const known = new Map(this.messages().map((m) => [m.id, m]));
        const fresh = p.messages.filter((m) => !known.has(m.id));
        const changed = p.messages.some(
          (m) => known.get(m.id)?.deleted !== m.deleted && known.has(m.id),
        );
        if (!fresh.length && !changed) return;
        const nearBottom = this.isNearBottom();
        const latest = new Map(p.messages.map((m) => [m.id, m]));
        this.messages.update((l) => [...l.map((m) => latest.get(m.id) ?? m), ...fresh]);
        this.participants.set(p.participants);
        this.api.salonUnread.set(0);
        if (fresh.length && nearBottom) this.scrollDown();
      },
      error: () => undefined,
    });
  }

  protected older() {
    const first = this.messages()[0];
    if (!first) return;
    const el = this.scroller()?.nativeElement;
    const before = el ? el.scrollHeight - el.scrollTop : 0;
    this.loadingOlder.set(true);
    this.api.salon(first.at).subscribe({
      next: (p) => {
        this.loadingOlder.set(false);
        this.messages.update((l) => [...p.messages, ...l]);
        this.more.set(p.more);
        // Garde la position de lecture
        setTimeout(() => {
          if (el) el.scrollTop = el.scrollHeight - before;
        });
      },
      error: () => this.loadingOlder.set(false),
    });
  }

  protected send(v: ComposerValue) {
    this.sending.set(true);
    this.api.postSalon(v.text, v.file).subscribe({
      next: (m) => {
        this.sending.set(false);
        this.composer()?.clear();
        if (!this.messages().some((x) => x.id === m.id)) this.messages.update((l) => [...l, m]);
        this.scrollDown();
      },
      error: (e) => {
        this.sending.set(false);
        this.composer()?.setError(errorMessage(e, "Le message n'a pas pu être envoyé."));
      },
    });
  }

  protected async remove(m: SalonMessage) {
    const ok = await this.confirm.ask({
      title: 'Retirer ce message ?',
      message: m.mine
        ? 'Il sera remplacé par « Message retiré » pour tout le monde.'
        : `Le message de ${m.author.name} sera remplacé par « Message retiré » pour tout le monde.`,
      confirmLabel: 'Retirer',
      tone: 'danger',
      icon: 'close',
    });
    if (!ok) return;
    this.api
      .deleteSalon(m.id)
      .subscribe((d) => this.messages.update((l) => l.map((x) => (x.id === d.id ? d : x))));
  }

  protected fileLoader(m: SalonMessage) {
    return () => this.api.salonFile(m.id);
  }

  private isNearBottom() {
    const el = this.scroller()?.nativeElement;
    return !el || el.scrollHeight - el.scrollTop - el.clientHeight < 160;
  }

  private scrollDown(instant = false) {
    setTimeout(() => {
      const el = this.scroller()?.nativeElement;
      if (el) el.scrollTo({ top: el.scrollHeight, behavior: instant ? 'auto' : 'smooth' });
    });
  }
}
