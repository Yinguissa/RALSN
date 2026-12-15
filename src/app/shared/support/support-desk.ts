import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { ROLE_LABELS } from '../../core/models/labels';
import { errorMessage } from '../../core/services/api';
import {
  MessagingService,
  SupportConversation,
  SupportMessage,
  SupportThread,
} from '../../core/services/messaging.service';
import { Icon } from '../components';
import {
  avatarColor,
  AttachmentView,
  ChatComposer,
  ComposerValue,
  byDay,
  hhmm,
  initials,
  shortWhen,
} from '../components/chat';

type Filter = 'ouvertes' | 'resolues' | 'toutes';

const TOPICS = [
  'Cotisation et paiement',
  'Compte et connexion',
  'Événements',
  'Carte de membre',
  'Commissions',
  'Autre question',
];

// Messagerie avec le support. mode « member » : l'utilisateur et ses demandes ; mode « staff » : l'équipe qui répond.
// Liste à gauche, conversation à droite ; sur téléphone, l'une puis l'autre.
@Component({
  selector: 'app-support-desk',
  imports: [DatePipe, Icon, ChatComposer, AttachmentView],
  templateUrl: './support-desk.html',
  styleUrl: './support-desk.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SupportDesk {
  readonly mode = input<'member' | 'staff'>('member');

  private readonly api = inject(MessagingService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly composer = viewChild(ChatComposer);
  private readonly scroller = viewChild<ElementRef<HTMLElement>>('scroller');

  protected readonly topics = TOPICS;
  protected readonly roles: Record<string, string> = { ...ROLE_LABELS };
  protected readonly list = signal<SupportConversation[]>([]);
  protected readonly loadingList = signal(true);
  protected readonly thread = signal<SupportThread | null>(null);
  protected readonly selectedId = signal<string | null>(null);
  protected readonly composing = signal(false);
  protected readonly subject = signal('');
  protected readonly sending = signal(false);
  protected readonly filter = signal<Filter>('ouvertes');
  protected readonly query = signal('');
  protected readonly error = signal('');

  protected readonly staff = computed(() => this.mode() === 'staff');
  protected readonly initials = initials;
  protected readonly color = avatarColor;
  protected readonly hhmm = hhmm;
  protected readonly when = shortWhen;

  protected readonly shown = computed(() => {
    const q = this.query().trim().toLowerCase();
    const f = this.staff() ? this.filter() : 'toutes';
    return this.list().filter(
      (c) =>
        (f === 'toutes' || (f === 'ouvertes' ? c.status === 'ouverte' : c.status === 'resolue')) &&
        (!q ||
          `${c.subject} ${c.requester.name} ${c.requester.email} ${c.lastMessage}`
            .toLowerCase()
            .includes(q)),
    );
  });
  protected readonly counts = computed(() => ({
    ouvertes: this.list().filter((c) => c.status === 'ouverte').length,
    resolues: this.list().filter((c) => c.status === 'resolue').length,
    toutes: this.list().length,
  }));

  protected readonly groups = computed(() =>
    byDay(this.thread()?.messages ?? [], (m) => (m.fromSupport ? 'support' : 'demandeur')),
  );

  constructor() {
    const ref = inject(DestroyRef);
    this.loadList(() => {
      const c = this.route.snapshot.queryParamMap.get('c');
      if (c) this.open(c);
    });
    const tick = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      this.loadList();
      const id = this.selectedId();
      if (id) this.refreshThread(id);
    }, 10_000);
    ref.onDestroy(() => clearInterval(tick));
  }

  // ---------- Liste ----------

  private loadList(then?: () => void) {
    const req = this.staff() ? this.api.inbox() : this.api.myConversations();
    req.subscribe({
      next: (l) => {
        this.list.set(l);
        this.loadingList.set(false);
        then?.();
      },
      error: () => this.loadingList.set(false),
    });
  }

  // ---------- Conversation ----------

  protected open(id: string) {
    this.composing.set(false);
    this.selectedId.set(id);
    this.error.set('');
    this.thread.set(null);
    this.router.navigate([], { queryParams: { c: id }, replaceUrl: true });
    this.load(id).subscribe({
      next: (t) => {
        this.thread.set(t);
        this.markReadLocally(id);
        this.scrollDown();
      },
      error: (e) => this.error.set(errorMessage(e, 'Conversation introuvable.')),
    });
  }

  private refreshThread(id: string) {
    this.load(id).subscribe({
      next: (t) => {
        const before = this.thread()?.messages.length ?? 0;
        if (this.selectedId() !== id) return;
        this.thread.set(t);
        this.markReadLocally(id);
        if (t.messages.length > before) this.scrollDown();
      },
      error: () => undefined,
    });
  }

  private load(id: string): Observable<SupportThread> {
    return this.staff() ? this.api.thread(id) : this.api.myThread(id);
  }

  private markReadLocally(id: string) {
    this.list.update((l) => l.map((c) => (c.id === id ? { ...c, unread: 0 } : c)));
    this.api.refreshCounts();
  }

  protected back() {
    this.selectedId.set(null);
    this.thread.set(null);
    this.composing.set(false);
    this.router.navigate([], { queryParams: {}, replaceUrl: true });
  }

  protected newRequest() {
    this.back();
    this.composing.set(true);
    this.subject.set('');
  }

  protected send(v: ComposerValue) {
    this.error.set('');
    if (this.composing()) {
      const subject = this.subject().trim();
      if (!subject)
        return this.composer()?.setError(
          "Indiquez l'objet de votre demande (ou choisissez un sujet).",
        );
      this.sending.set(true);
      this.api.openConversation(subject, v.text, v.file).subscribe({
        next: (t) => {
          this.sending.set(false);
          this.composer()?.clear();
          this.composing.set(false);
          this.list.update((l) => [t.conversation, ...l]);
          this.selectedId.set(t.conversation.id);
          this.thread.set(t);
          this.router.navigate([], { queryParams: { c: t.conversation.id }, replaceUrl: true });
          this.scrollDown();
        },
        error: (e) => {
          this.sending.set(false);
          this.composer()?.setError(errorMessage(e, "La demande n'a pas pu être envoyée."));
        },
      });
      return;
    }
    const id = this.selectedId();
    if (!id) return;
    this.sending.set(true);
    const req = this.staff()
      ? this.api.replyAsSupport(id, v.text, v.file)
      : this.api.replyAsMember(id, v.text, v.file);
    req.subscribe({
      next: (m) => {
        this.sending.set(false);
        this.composer()?.clear();
        this.thread.update((t) =>
          t
            ? {
                conversation: { ...t.conversation, status: 'ouverte', lastAt: m.at },
                messages: [...t.messages, m],
              }
            : t,
        );
        this.list.update((l) =>
          l.map((c) =>
            c.id === id
              ? {
                  ...c,
                  status: this.staff() ? c.status : 'ouverte',
                  lastAt: m.at,
                  lastMessage: m.text || 'Pièce jointe',
                  lastFromSupport: m.fromSupport,
                }
              : c,
          ),
        );
        this.scrollDown();
      },
      error: (e) => {
        this.sending.set(false);
        this.composer()?.setError(errorMessage(e, "Le message n'a pas pu être envoyé."));
      },
    });
  }

  protected toggleStatus() {
    const t = this.thread();
    if (!t) return;
    const next = t.conversation.status === 'ouverte' ? 'resolue' : 'ouverte';
    this.api.setStatus(t.conversation.id, next).subscribe((c) => {
      this.thread.set({ ...t, conversation: c });
      this.list.update((l) => l.map((x) => (x.id === c.id ? c : x)));
    });
  }

  protected fileLoader(m: SupportMessage) {
    return () => this.api.supportFile(m.id);
  }

  private scrollDown() {
    setTimeout(() => {
      const el = this.scroller()?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }
}
