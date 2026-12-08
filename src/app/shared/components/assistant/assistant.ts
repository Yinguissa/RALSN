import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { AssistantService, MAX_QUESTION_LENGTH } from '../../../core/assistant/assistant.service';
import { defaultSuggestions } from '../../../core/assistant/knowledge';
import { SITE } from '../../../core/config/site.config';
import { I18nService, TranslatePipe } from '../../../core/i18n';
import { Icon } from '../icon';

const OPEN_KEY = 'ralsn.assistant.open';
const TEASER_KEY = 'ralsn.assistant.teaser';
const TEASER_DELAY = 6000;

// Assistant du site public : bouton flottant en bas à droite et fenêtre de discussion.
// Il répond à partir des contenus du site (voir core/assistant/knowledge.ts).
@Component({
  selector: 'app-assistant',
  imports: [RouterLink, Icon, TranslatePipe],
  templateUrl: './assistant.html',
  styleUrl: './assistant.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.is-hidden]': 'hidden()',
    '(document:keydown.escape)': 'open() && close()',
  },
})
export class Assistant {
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  protected readonly chat = inject(AssistantService);
  protected readonly i18n = inject(I18nService);
  protected readonly site = SITE;
  protected readonly max = MAX_QUESTION_LENGTH;

  /** Masque le bouton (par exemple quand le menu mobile est ouvert). */
  readonly hidden = input(false);

  protected readonly open = signal(sessionStorage.getItem(OPEN_KEY) === '1');
  protected readonly teaser = signal(false);
  protected readonly draft = signal('');

  private readonly body = viewChild<ElementRef<HTMLElement>>('body');
  private readonly field = viewChild<ElementRef<HTMLTextAreaElement>>('field');
  private readonly launcher = viewChild<ElementRef<HTMLButtonElement>>('launcher');

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  /** Questions proposées au départ, selon la page consultée. */
  protected readonly starters = computed(() => defaultSuggestions(this.i18n.lang(), this.url()));

  /** Dernière réponse de l'assistant : c'est elle qui porte les suggestions de relance. */
  protected readonly lastBotId = computed(() => [...this.chat.messages()].reverse().find((m) => m.from === 'bot')?.id);

  constructor() {
    // Petite bulle d'invitation, une fois par session, si la personne n'a pas encore ouvert l'assistant.
    if (!this.open() && sessionStorage.getItem(TEASER_KEY) !== '1') {
      const timer = setTimeout(() => !this.open() && this.teaser.set(true), TEASER_DELAY);
      effect((onCleanup) => onCleanup(() => clearTimeout(timer)));
    }

    effect(() => {
      sessionStorage.setItem(OPEN_KEY, this.open() ? '1' : '0');
      // Sur téléphone, la fenêtre occupe tout l'écran : la page derrière ne défile plus.
      const small = this.document.defaultView?.matchMedia('(max-width: 599px)').matches ?? false;
      this.document.body.classList.toggle('no-scroll-assistant', this.open() && small);
    });

    // Fait défiler jusqu'au dernier message après chaque ajout.
    afterRenderEffect(() => {
      this.chat.messages().length;
      this.chat.typing();
      const opened = this.open();
      const el = untracked(() => this.body()?.nativeElement);
      if (el && opened) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    });
  }

  protected toggle(): void {
    if (this.open()) this.close();
    else this.show();
  }

  protected show(): void {
    this.open.set(true);
    this.hideTeaser();
    setTimeout(() => this.field()?.nativeElement.focus({ preventScroll: true }), 220);
  }

  protected close(): void {
    this.open.set(false);
    this.launcher()?.nativeElement.focus({ preventScroll: true });
  }

  protected hideTeaser(): void {
    this.teaser.set(false);
    sessionStorage.setItem(TEASER_KEY, '1');
  }

  protected send(text = this.draft()): void {
    if (!text.trim() || this.chat.typing()) return;
    this.chat.ask(text, this.url());
    this.draft.set('');
    const el = this.field()?.nativeElement;
    if (el) {
      el.value = '';
      el.style.height = '';
      el.focus({ preventScroll: true });
    }
  }

  protected onInput(event: Event): void {
    const el = event.target as HTMLTextAreaElement;
    this.draft.set(el.value);
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`;
  }

  protected onEnter(event: Event): void {
    const e = event as KeyboardEvent;
    // Maj + Entrée : retour à la ligne. Entrée pendant une saisie avec accents (IME) : ignorée.
    if (e.shiftKey || e.isComposing) return;
    e.preventDefault();
    this.send();
  }

  /** Après un lien suivi depuis l'assistant : sur téléphone, on referme pour laisser voir la page. */
  protected followed(): void {
    const small = this.document.defaultView?.matchMedia('(max-width: 599px)').matches ?? false;
    if (small) this.open.set(false);
  }

  protected reset(): void {
    this.chat.reset();
    this.field()?.nativeElement.focus({ preventScroll: true });
  }

  protected time(iso: string): string {
    return new Intl.DateTimeFormat(this.i18n.lang(), { hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
  }
}
