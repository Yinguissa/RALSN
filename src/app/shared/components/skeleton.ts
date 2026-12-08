import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

// Squelette de chargement : formes grises qui scintillent à la place des résultats.
//   <app-skeleton variant="rows" [count]="6" />    lignes de tableau ou de liste
//   <app-skeleton variant="cards" [count]="6" />   cartes (annuaire, actualités)
@Component({
  selector: 'app-skeleton',
  host: { 'aria-busy': 'true', role: 'status' },
  template: `
    <span class="sr-only">Chargement</span>
    @if (variant() === 'cards') {
      <div class="sk-cards">
        @for (i of items(); track i) {
          <div class="sk-card" [style.animation-delay.ms]="i * 60">
            <span class="sk sk--circle"></span>
            <span class="sk sk--line" style="width: 70%"></span>
            <span class="sk sk--line sk--thin" style="width: 90%"></span>
            <span class="sk sk--line sk--thin" style="width: 45%"></span>
          </div>
        }
      </div>
    } @else {
      <div class="sk-rows">
        @for (i of items(); track i) {
          <div class="sk-row" [style.animation-delay.ms]="i * 50">
            <span class="sk sk--circle sk--sm"></span>
            <span class="sk-row__text">
              <span class="sk sk--line" [style.width.%]="55 + ((i * 17) % 35)"></span>
              <span class="sk sk--line sk--thin" [style.width.%]="30 + ((i * 23) % 30)"></span>
            </span>
            <span class="sk sk--pill"></span>
          </div>
        }
      </div>
    }
  `,
  styles: `
    :host {
      display: block;
    }
    .sk {
      display: block;
      border-radius: 6px;
      background: linear-gradient(90deg, #e6e3da 0%, #f3f1ea 40%, #e6e3da 80%);
      background-size: 300% 100%;
      animation: shimmer 1.3s ease-in-out infinite;
    }
    .sk--line {
      height: 12px;
    }
    .sk--thin {
      height: 9px;
    }
    .sk--circle {
      width: 52px;
      height: 52px;
      border-radius: 50%;
    }
    .sk--sm {
      width: 34px;
      height: 34px;
      flex: none;
    }
    .sk--pill {
      width: 64px;
      height: 22px;
      border-radius: 999px;
      flex: none;
    }
    .sk-rows {
      display: flex;
      flex-direction: column;
    }
    .sk-row {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 14px 4px;
      border-bottom: 1px solid var(--line-cool);
      animation: fade 0.3s both;
      &:last-child {
        border-bottom: 0;
      }
    }
    .sk-row__text {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: 8px;
    }
    .sk-cards {
      display: grid;
      gap: 16px;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    }
    .sk-card {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 22px;
      border-radius: var(--radius-md);
      background: var(--white);
      animation: fade 0.3s both;
    }
    @keyframes shimmer {
      from {
        background-position: 100% 0;
      }
      to {
        background-position: -100% 0;
      }
    }
    @keyframes fade {
      from {
        opacity: 0;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Skeleton {
  readonly variant = input<'rows' | 'cards'>('rows');
  readonly count = input(5);
  protected readonly items = computed(() => Array.from({ length: this.count() }, (_, i) => i));
}
