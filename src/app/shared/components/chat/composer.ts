import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { Icon } from '../icon';
import { fileSize } from './attachment';

export interface ComposerValue {
  text: string;
  file: File | null;
}

const ACCEPT = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
];

// Zone d'écriture : texte (Entrée pour envoyer, Maj + Entrée pour aller à la ligne), fichier joint, bouton d'envoi.
@Component({
  selector: 'app-chat-composer',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (error()) {
      <p class="cmp-err" role="alert">{{ error() }}</p>
    }
    @if (file(); as f) {
      <div class="cmp-file">
        <app-icon [name]="f.type.startsWith('image/') ? 'image' : 'paperclip'" [size]="16" />
        <span>{{ f.name }}</span>
        <small>{{ size(f.size) }}</small>
        <button type="button" (click)="file.set(null)" aria-label="Retirer le fichier">
          <app-icon name="close" [size]="14" />
        </button>
      </div>
    }
    <div class="cmp" [class.is-disabled]="disabled()">
      <label
        class="cmp-attach"
        [title]="'Joindre un fichier (images, PDF, Word, Excel, PowerPoint ; 25 Mo au plus)'"
      >
        <app-icon name="paperclip" [size]="19" />
        <span class="sr-only">Joindre un fichier</span>
        <input
          type="file"
          [accept]="accept"
          (change)="pick($event)"
          [disabled]="disabled() || busy()"
        />
      </label>
      <textarea
        #box
        rows="1"
        [placeholder]="placeholder()"
        [value]="text()"
        (input)="onInput($event)"
        (keydown.enter)="onEnter($any($event))"
        [disabled]="disabled()"
        maxlength="5000"
        aria-label="Votre message"
      ></textarea>
      <button
        type="button"
        class="cmp-send"
        (click)="send()"
        [disabled]="disabled() || busy() || (!text().trim() && !file())"
        aria-label="Envoyer"
      >
        @if (busy()) {
          <span class="cmp-spin"></span>
        } @else {
          <app-icon name="send" [size]="18" />
        }
      </button>
    </div>
    <p class="cmp-hint">Entrée pour envoyer · Maj + Entrée pour aller à la ligne</p>
  `,
  styles: `
    :host {
      display: block;
    }
    .cmp {
      display: flex;
      align-items: flex-end;
      gap: 6px;
      padding: 6px;
      border: 1.5px solid var(--line);
      border-radius: 22px;
      background: var(--white);
      transition:
        border-color 0.15s,
        box-shadow 0.15s;
      &:focus-within {
        border-color: var(--forest);
        box-shadow: 0 0 0 4px var(--laurel-soft);
      }
      &.is-disabled {
        opacity: 0.6;
      }
    }
    textarea {
      flex: 1;
      min-width: 0;
      max-height: 160px;
      padding: 10px 4px;
      border: 0;
      background: none;
      font: inherit;
      line-height: 1.45;
      color: var(--ink);
      resize: none;
      outline: none;
    }
    .cmp-attach,
    .cmp-send {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: none;
      width: 42px;
      height: 42px;
      border: 0;
      border-radius: 50%;
      cursor: pointer;
    }
    .cmp-attach {
      overflow: hidden;
      background: transparent;
      color: var(--muted);
      &:hover {
        background: var(--cream);
        color: var(--forest);
      }
      input {
        position: absolute;
        inset: 0;
        opacity: 0;
        cursor: pointer;
      }
    }
    .cmp-send {
      background: var(--forest);
      color: var(--white);
      transition:
        transform 0.12s,
        background 0.15s;
      &:hover:not(:disabled) {
        background: var(--forest-deep);
      }
      &:active:not(:disabled) {
        transform: scale(0.92);
      }
      &:disabled {
        background: var(--line);
        color: var(--muted-light);
        cursor: default;
      }
    }
    .cmp-file {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      max-width: 100%;
      margin-bottom: 8px;
      padding: 6px 6px 6px 12px;
      border-radius: 999px;
      background: var(--laurel-soft);
      color: var(--forest);
      font-size: 0.85rem;
      span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-weight: 600;
      }
      small {
        flex: none;
        color: var(--muted);
      }
      button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        width: 26px;
        height: 26px;
        border: 0;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.7);
        cursor: pointer;
      }
    }
    .cmp-err {
      margin: 0 0 8px;
      font-size: 0.85rem;
      color: var(--danger);
    }
    .cmp-hint {
      margin: 6px 0 0 14px;
      font-size: 0.72rem;
      color: var(--muted-light);
      @media (hover: none) {
        display: none;
      }
    }
    .cmp-spin {
      width: 16px;
      height: 16px;
      border: 2px solid rgba(255, 255, 255, 0.35);
      border-top-color: #fff;
      border-radius: 50%;
      animation: cmp-spin 0.7s linear infinite;
    }
    @keyframes cmp-spin {
      to {
        transform: rotate(360deg);
      }
    }
  `,
})
export class ChatComposer {
  readonly placeholder = input('Écrire un message…');
  readonly busy = input(false);
  readonly disabled = input(false);
  readonly submitted = output<ComposerValue>();

  protected readonly text = signal('');
  protected readonly file = signal<File | null>(null);
  protected readonly error = signal('');
  protected readonly accept = ACCEPT.join(',');
  private readonly box = viewChild<ElementRef<HTMLTextAreaElement>>('box');

  protected size(b: number) {
    return fileSize(b);
  }

  protected onInput(e: Event) {
    const t = e.target as HTMLTextAreaElement;
    this.text.set(t.value);
    t.style.height = 'auto';
    t.style.height = `${Math.min(t.scrollHeight, 160)}px`;
  }

  protected onEnter(e: KeyboardEvent) {
    if (e.shiftKey || e.isComposing) return;
    e.preventDefault();
    this.send();
  }

  protected pick(e: Event) {
    const input = e.target as HTMLInputElement;
    const f = input.files?.[0];
    input.value = '';
    if (!f) return;
    this.error.set('');
    if (!ACCEPT.includes(f.type))
      return this.error.set('Format non accepté : images, PDF, Word, Excel ou PowerPoint.');
    if (f.size > 25 * 1024 * 1024) return this.error.set('Le fichier dépasse 25 Mo.');
    this.file.set(f);
  }

  protected send() {
    if (this.disabled() || this.busy() || (!this.text().trim() && !this.file())) return;
    this.submitted.emit({ text: this.text().trim(), file: this.file() });
  }

  /** À appeler par le parent une fois le message envoyé. */
  clear() {
    this.text.set('');
    this.file.set(null);
    this.error.set('');
    const b = this.box()?.nativeElement;
    if (b) {
      b.value = '';
      b.style.height = 'auto';
      b.focus();
    }
  }

  setError(message: string) {
    this.error.set(message);
  }
}
