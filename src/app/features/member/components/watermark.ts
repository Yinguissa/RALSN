import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Member } from '../../../core/models';

/**
 * Filigrane nominatif posé sur les pages confidentielles (annuaire, documents, espaces de commission).
 * Il dissuade les captures d'écran : chaque copie porte le nom, l'organisation et l'heure.
 */
@Component({
  selector: 'app-watermark',
  imports: [DatePipe],
  template: `
    <div class="wm" aria-hidden="true">
      @for (i of tiles; track i) {
        <span>
          <b>{{ name() }}</b> · {{ stamp | date: 'dd/MM/yyyy HH:mm' }}<br />
          {{ org() }}
        </span>
      }
    </div>
  `,
  styles: `
    :host {
      position: fixed;
      inset: 0;
      z-index: 1;
      pointer-events: none;
      overflow: hidden;
    }
    .wm {
      position: absolute;
      inset: -20%;
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      grid-auto-rows: 190px;
      align-items: center;
      justify-items: center;
      transform: rotate(-24deg);
      user-select: none;
    }
    span {
      color: var(--forest);
      opacity: 0.055;
      font-family: var(--font-title);
      font-size: 0.95rem;
      line-height: 1.5;
      text-align: center;
      white-space: nowrap;
    }
    b {
      font-weight: 700;
    }
    @media print {
      span {
        opacity: 0.18;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Watermark {
  readonly member = input<Member | undefined>();
  protected readonly stamp = new Date();
  protected readonly tiles = Array.from({ length: 40 }, (_, i) => i);
  protected readonly name = computed(() => {
    const m = this.member();
    return m ? `${m.firstName} ${m.lastName.toUpperCase()}` : '';
  });
  protected readonly org = computed(() => {
    const m = this.member();
    return m ? `${m.organization}, ${m.country}` : '';
  });
}
