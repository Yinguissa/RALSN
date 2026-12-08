import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { I18nService, LANGS } from '../../core/i18n';

// Sélecteur FR / EN. Le curseur glisse sous la langue active.
@Component({
  selector: 'app-lang-switch',
  template: `
    <div class="switch" [class.on-dark]="dark()" role="group" [attr.aria-label]="i18n.t('lang.label')">
      <span class="thumb" [style.transform]="i18n.lang() === 'en' ? 'translateX(100%)' : null" aria-hidden="true"></span>
      @for (l of langs; track l.id) {
        <button
          type="button"
          [class.is-active]="i18n.lang() === l.id"
          [attr.aria-pressed]="i18n.lang() === l.id"
          [attr.lang]="l.id"
          [title]="l.name"
          (click)="i18n.set(l.id)"
        >
          {{ l.label }}
        </button>
      }
    </div>
  `,
  styles: `
    .switch {
      position: relative;
      display: inline-grid;
      grid-template-columns: 1fr 1fr;
      padding: 3px;
      border-radius: 999px;
      border: 1px solid var(--line);
      background: var(--white);
    }
    .thumb {
      position: absolute;
      top: 3px;
      bottom: 3px;
      left: 3px;
      width: calc(50% - 3px);
      border-radius: 999px;
      background: var(--forest);
      transition: transform 0.35s var(--ease-out);
    }
    button {
      position: relative;
      z-index: 1;
      min-width: 38px;
      height: 28px;
      padding: 0 8px;
      border: 0;
      background: none;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      color: var(--muted);
      cursor: pointer;
      transition: color 0.25s;
    }
    button.is-active {
      color: var(--white);
    }
    .on-dark {
      border-color: rgba(255, 255, 255, 0.2);
      background: rgba(255, 255, 255, 0.06);
      .thumb {
        background: var(--laurel);
      }
      button {
        color: rgba(255, 255, 255, 0.7);
      }
      button.is-active {
        color: var(--forest-deep);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LangSwitch {
  protected readonly i18n = inject(I18nService);
  protected readonly langs = LANGS;
  readonly dark = input(false);
}
