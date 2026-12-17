import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  inject,
  input,
  signal,
} from '@angular/core';
import { Observable } from 'rxjs';
import { Attachment } from '../../../core/services/messaging.service';
import { Icon } from '../icon';

/** Taille lisible : « 820 Ko », « 2,4 Mo ». */
export function fileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
  return `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} Mo`;
}

// Pièce jointe d'un message : aperçu pour une image, sinon une étiquette avec le nom et la taille.
// Le fichier est privé : il est chargé avec la session de l'utilisateur, jamais par une adresse publique.
@Component({
  selector: 'app-attachment',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (file().image) {
      <button type="button" class="att-img" (click)="save()" [title]="'Télécharger ' + file().name">
        @if (preview()) {
          <img [src]="preview()" [alt]="file().name" />
        } @else {
          <span class="att-img__wait"></span>
        }
        <span class="att-img__name"><app-icon name="download" [size]="13" />{{ file().name }}</span>
      </button>
    } @else {
      <button
        type="button"
        class="att-doc"
        [class.is-mine]="mine()"
        (click)="save()"
        [title]="'Télécharger ' + file().name"
      >
        <span class="att-doc__ico">{{ ext() }}</span>
        <span class="att-doc__text">
          <strong>{{ file().name }}</strong>
          <small>{{ size() }} · {{ busy() ? 'Téléchargement…' : 'Télécharger' }}</small>
        </span>
        <app-icon name="download" [size]="16" />
      </button>
    }
  `,
  styles: `
    :host {
      display: block;
      margin-top: 6px;
    }
    .att-img {
      position: relative;
      display: block;
      padding: 0;
      border: 0;
      border-radius: 14px;
      overflow: hidden;
      background: var(--line);
      cursor: pointer;
      img {
        display: block;
        max-width: min(320px, 100%);
        max-height: 260px;
        object-fit: cover;
      }
      &__wait {
        display: block;
        width: 240px;
        max-width: 100%;
        height: 160px;
        background: linear-gradient(110deg, #e6e9e6 30%, #f3f5f3 50%, #e6e9e6 70%);
        background-size: 250% 100%;
        animation: att-wait 1.3s linear infinite;
      }
      &__name {
        position: absolute;
        left: 8px;
        right: 8px;
        bottom: 8px;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        width: fit-content;
        max-width: calc(100% - 16px);
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(1, 26, 54, 0.7);
        color: #fff;
        font-size: 0.72rem;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        opacity: 0;
        transition: opacity 0.15s;
      }
      &:hover .att-img__name,
      &:focus-visible .att-img__name {
        opacity: 1;
      }
    }
    .att-doc {
      display: flex;
      align-items: center;
      gap: 10px;
      width: min(300px, 100%);
      padding: 8px 12px 8px 8px;
      border: 1px solid var(--line);
      border-radius: 14px;
      background: var(--white);
      font: inherit;
      text-align: left;
      color: var(--ink);
      cursor: pointer;
      &:hover {
        border-color: var(--forest);
      }
      &__ico {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        width: 40px;
        height: 40px;
        border-radius: 10px;
        background: var(--laurel-soft);
        color: var(--forest);
        font-size: 0.68rem;
        font-weight: 800;
        text-transform: uppercase;
      }
      &__text {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        strong {
          font-size: 0.85rem;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        small {
          font-size: 0.75rem;
          color: var(--muted-light);
        }
      }
    }
    @keyframes att-wait {
      to {
        background-position: -150% 0;
      }
    }
  `,
})
export class AttachmentView implements OnInit {
  readonly file = input.required<Attachment>();
  /** Fonction qui charge le fichier avec la session de l'utilisateur. */
  readonly load = input.required<() => Observable<Blob>>();
  readonly mine = input(false);

  protected readonly preview = signal('');
  protected readonly busy = signal(false);
  private url = '';

  constructor() {
    inject(DestroyRef).onDestroy(() => this.url && URL.revokeObjectURL(this.url));
  }

  ngOnInit() {
    if (this.file().image) {
      this.load()().subscribe({
        next: (b) => {
          this.url = URL.createObjectURL(b);
          this.preview.set(this.url);
        },
        error: () => undefined,
      });
    }
  }

  protected ext() {
    const n = this.file().name;
    return n.includes('.') ? n.slice(n.lastIndexOf('.') + 1, n.lastIndexOf('.') + 5) : 'fic';
  }

  protected size() {
    return fileSize(this.file().size);
  }

  protected save() {
    const go = (href: string) => {
      const a = document.createElement('a');
      a.href = href;
      a.download = this.file().name;
      document.body.appendChild(a);
      a.click();
      a.remove();
    };
    if (this.url) return go(this.url);
    this.busy.set(true);
    this.load()().subscribe({
      next: (b) => {
        this.busy.set(false);
        const href = URL.createObjectURL(b);
        go(href);
        setTimeout(() => URL.revokeObjectURL(href), 2000);
      },
      error: () => this.busy.set(false),
    });
  }
}
