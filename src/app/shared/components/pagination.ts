import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { I18nService } from '../../core/i18n';
import { Pager } from '../utils/pager';

// Barre de pagination. Se cache toute seule s'il n'y a qu'une page.
//
//   <div #top>...liste...</div>
//   <app-pagination [pager]="pager" [anchor]="top" />
//
// translated = true pour le site public (suit la langue FR / EN). Le back-office reste en français.
@Component({
  selector: 'app-pagination',
  template: `
    @if (pager().pageCount() > 1) {
      <nav class="pg" [attr.aria-label]="t('Pagination', 'Pagination')">
        <p class="pg__range">
          <strong>{{ pager().from() }} {{ t('à', 'to') }} {{ pager().to() }}</strong> {{ t('sur', 'of') }} {{ pager().total() }}
        </p>
        <div class="pg__controls">
          <button type="button" class="pg__step" [disabled]="pager().current() === 1" (click)="go(pager().current() - 1)">
            {{ t('Précédent', 'Previous') }}
          </button>
          <span class="pg__pages">
            @for (p of pages(); track $index) {
              @if (p === 0) {
                <span class="pg__gap" aria-hidden="true">…</span>
              } @else {
                <button
                  type="button"
                  class="pg__num"
                  [class.is-active]="p === pager().current()"
                  [attr.aria-current]="p === pager().current() ? 'page' : null"
                  [attr.aria-label]="t('Page ', 'Page ') + p"
                  (click)="go(p)"
                >
                  {{ p }}
                </button>
              }
            }
          </span>
          <span class="pg__compact">{{ pager().current() }} / {{ pager().pageCount() }}</span>
          <button type="button" class="pg__step" [disabled]="pager().current() === pager().pageCount()" (click)="go(pager().current() + 1)">
            {{ t('Suivant', 'Next') }}
          </button>
        </div>
      </nav>
    }
  `,
  styles: `
    .pg {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px 20px;
      margin-top: 20px;
      font-size: 0.88rem;
    }
    .pg__range {
      margin: 0;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
      strong {
        color: var(--ink);
        font-weight: 600;
      }
    }
    .pg__controls {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .pg__pages {
      display: none;
      gap: 4px;
      @media (min-width: 600px) {
        display: flex;
      }
    }
    .pg__compact {
      min-width: 56px;
      text-align: center;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      @media (min-width: 600px) {
        display: none;
      }
    }
    button {
      min-height: 38px;
      border: 1.5px solid var(--line);
      border-radius: 999px;
      background: var(--white);
      font-weight: 600;
      cursor: pointer;
      transition:
        background-color 0.2s,
        border-color 0.2s,
        color 0.2s;
      &:hover:not(:disabled) {
        border-color: var(--forest);
        color: var(--forest);
      }
      &:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }
    }
    .pg__step {
      padding: 0 16px;
    }
    .pg__num {
      min-width: 38px;
      padding: 0 6px;
      font-variant-numeric: tabular-nums;
      &.is-active {
        background: var(--forest);
        border-color: var(--forest);
        color: var(--white);
        box-shadow: inset 0 -2px 0 var(--laurel);
      }
    }
    .pg__gap {
      align-self: center;
      padding: 0 4px;
      color: var(--muted);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Pagination {
  private readonly i18n = inject(I18nService);

  readonly pager = input.required<Pager<unknown>>();
  /** Élément à remettre en haut de l'écran au changement de page. */
  readonly anchor = input<HTMLElement>();
  readonly translated = input(false);

  /** Numéros à afficher ; 0 marque un saut (…). */
  protected readonly pages = computed(() => {
    const count = this.pager().pageCount();
    const current = this.pager().current();
    if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
    const set = new Set([1, count, current - 1, current, current + 1].filter((p) => p >= 1 && p <= count));
    const sorted = [...set].sort((a, b) => a - b);
    const out: number[] = [];
    sorted.forEach((p, i) => {
      if (i && p - sorted[i - 1] > 1) out.push(0);
      out.push(p);
    });
    return out;
  });

  protected t(fr: string, en: string): string {
    return this.translated() && this.i18n.lang() === 'en' ? en : fr;
  }

  protected go(page: number): void {
    this.pager().go(page);
    const el = this.anchor();
    if (el && el.getBoundingClientRect().top < 0) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}
