import { ChangeDetectionStrategy, Component, ElementRef, Injectable, effect, inject, signal, viewChild } from '@angular/core';
import { Icon } from './icon';

// Fenêtre de confirmation commune à tout le site.
// Utilisation : `if (await inject(ConfirmService).ask({ ... })) { ... }`

export interface ConfirmOptions {
  title: string;
  message: string;
  /** Lignes mises en avant (ex. : « Avant : Bureau », « Après : Éditeur »). */
  details?: { label: string; value: string }[];
  confirmLabel?: string;
  cancelLabel?: string;
  /** danger : action qui retire quelque chose ; brand : action normale. */
  tone?: 'danger' | 'brand';
  icon?: string;
}

@Injectable({ providedIn: 'root' })
export class ConfirmService {
  readonly current = signal<(ConfirmOptions & { resolve: (ok: boolean) => void }) | null>(null);

  ask(options: ConfirmOptions): Promise<boolean> {
    this.current()?.resolve(false);
    return new Promise((resolve) => this.current.set({ ...options, resolve }));
  }

  close(ok: boolean) {
    const c = this.current();
    this.current.set(null);
    c?.resolve(ok);
  }
}

@Component({
  selector: 'app-confirm-dialog',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'service.current() && service.close(false)' },
  template: `
    @if (service.current(); as c) {
      <div class="cf-backdrop" (click)="service.close(false)">
        <div
          class="cf"
          [attr.data-tone]="c.tone ?? 'brand'"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="cf-title"
          aria-describedby="cf-text"
          (click)="$event.stopPropagation()"
        >
          <span class="cf__icon"><app-icon [name]="c.icon ?? (c.tone === 'danger' ? 'info' : 'check')" [size]="24" /></span>
          <h2 id="cf-title">{{ c.title }}</h2>
          <p id="cf-text">{{ c.message }}</p>
          @if (c.details?.length) {
            <dl class="cf__details">
              @for (d of c.details; track d.label) {
                <div><dt>{{ d.label }}</dt><dd>{{ d.value }}</dd></div>
              }
            </dl>
          }
          <div class="cf__actions">
            <button #cancel type="button" class="cf__btn cf__btn--ghost" (click)="service.close(false)">{{ c.cancelLabel ?? 'Annuler' }}</button>
            <button type="button" class="cf__btn cf__btn--main" (click)="service.close(true)">{{ c.confirmLabel ?? 'Confirmer' }}</button>
          </div>
        </div>
      </div>
    }
  `,
  styles: `
    .cf-backdrop {
      position: fixed;
      inset: 0;
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      background: rgba(7, 40, 24, 0.55);
      backdrop-filter: blur(4px);
      animation: cf-fade 0.18s ease-out;
    }
    .cf {
      width: 100%;
      max-width: 420px;
      padding: 30px 28px 24px;
      border-radius: 24px;
      background: var(--white);
      border-top: 4px solid var(--laurel);
      box-shadow: 0 24px 60px rgba(7, 40, 24, 0.35);
      text-align: center;
      animation: cf-pop 0.22s cubic-bezier(0.2, 0.9, 0.3, 1.2);
    }
    .cf[data-tone='danger'] {
      border-top-color: var(--danger);
    }
    .cf__icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 56px;
      height: 56px;
      margin-bottom: 14px;
      border-radius: 50%;
      background: var(--laurel-soft);
      color: var(--forest);
      box-shadow: 0 0 0 8px rgba(201, 164, 58, 0.12);
    }
    .cf[data-tone='danger'] .cf__icon {
      background: var(--danger-soft);
      color: var(--danger);
      box-shadow: 0 0 0 8px rgba(154, 52, 18, 0.08);
    }
    h2 {
      margin: 0 0 8px;
      font-family: var(--font-title);
      font-size: 1.3rem;
      color: var(--forest);
    }
    p {
      margin: 0 0 18px;
      color: var(--muted);
      line-height: 1.5;
    }
    .cf__details {
      margin: 0 0 20px;
      padding: 4px 16px;
      border-radius: 14px;
      background: var(--cream);
      text-align: left;
      div {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        padding: 9px 0;
      }
      div + div {
        border-top: 1px solid var(--line);
      }
      dt {
        color: var(--muted-light);
        font-size: 0.88rem;
      }
      dd {
        margin: 0;
        font-weight: 600;
        color: var(--ink);
        text-align: right;
      }
    }
    .cf__actions {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }
    .cf__btn {
      min-height: 46px;
      padding: 0 16px;
      border: 0;
      border-radius: 999px;
      font: inherit;
      font-weight: 600;
      cursor: pointer;
      transition: transform 0.12s, background 0.15s;
      &:active {
        transform: scale(0.97);
      }
      &:focus-visible {
        outline: 3px solid var(--laurel-light);
        outline-offset: 2px;
      }
    }
    .cf__btn--ghost {
      background: var(--cream);
      color: var(--ink);
      &:hover {
        background: var(--line);
      }
    }
    .cf__btn--main {
      background: var(--forest);
      color: var(--white);
      &:hover {
        background: var(--forest-deep);
      }
    }
    .cf[data-tone='danger'] .cf__btn--main {
      background: var(--danger);
      &:hover {
        background: #7c2a0e;
      }
    }
    @keyframes cf-fade {
      from {
        opacity: 0;
      }
    }
    @keyframes cf-pop {
      from {
        opacity: 0;
        transform: translateY(12px) scale(0.96);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .cf-backdrop,
      .cf {
        animation: none;
      }
    }
  `,
})
export class ConfirmDialog {
  protected readonly service = inject(ConfirmService);
  private readonly cancel = viewChild<ElementRef<HTMLButtonElement>>('cancel');

  constructor() {
    // Le focus va sur « Annuler » : Entrée par réflexe ne valide rien par erreur.
    effect(() => this.cancel()?.nativeElement.focus());
  }
}
