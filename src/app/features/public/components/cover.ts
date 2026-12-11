import { ChangeDetectionStrategy, Component, effect, input, signal } from '@angular/core';
import { Icon } from '../../../shared/components';

/** Photo de couverture avec visuel de remplacement aux couleurs du réseau
 *  tant que le fichier n'existe pas (ou ne se charge pas). */
@Component({
  selector: 'app-cover',
  imports: [Icon],
  template: `
    @if (src() && !failed()) {
      <img [src]="src()" [alt]="alt()" [attr.loading]="eager() ? null : 'lazy'" decoding="async" (error)="failed.set(true)" />
    } @else {
      <div class="cover-fallback" [class]="'cover-fallback cover-fallback--' + tone()" role="img" [attr.aria-label]="alt() || null">
        <svg class="cover-fallback__rays" viewBox="-200 -200 400 400" aria-hidden="true">
          <circle r="54" />
          @for (a of rays; track a) {
            <line x1="0" y1="-70" x2="0" [attr.y2]="$even ? -190 : -135" [attr.transform]="'rotate(' + a + ')'" />
          }
        </svg>
        @if (icon()) {
          <app-icon [name]="icon()" [size]="iconSize()" />
        }
      </div>
    }
  `,
  styles: `
    :host {
      display: block;
      position: relative;
      overflow: hidden;
      background: var(--forest);
    }
    img,
    .cover-fallback {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }
    img {
      object-fit: cover;
      transition: transform 0.5s var(--ease-out);
    }
    .cover-fallback {
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--laurel-light);
      background: radial-gradient(circle at 30% 20%, var(--forest-line), var(--forest-deep) 75%);

      &--ink {
        color: var(--green-bright);
        background: radial-gradient(circle at 70% 20%, var(--ink-line), var(--ink) 75%);
      }
      &--leaf {
        color: var(--laurel-soft);
        background: radial-gradient(circle at 30% 80%, var(--leaf), var(--forest-deep) 80%);
      }
      &--laurel {
        color: var(--forest-deep);
        background: radial-gradient(circle at 70% 70%, var(--laurel-light), var(--laurel) 80%);
      }
    }
    .cover-fallback__rays {
      position: absolute;
      right: -18%;
      bottom: -40%;
      width: 75%;
      opacity: 0.22;
      fill: none;
      stroke: currentColor;
      stroke-width: 3;
      stroke-linecap: round;
    }
    app-icon {
      position: relative;
      opacity: 0.9;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Cover {
  readonly src = input<string | undefined>('');
  readonly alt = input('');
  readonly icon = input('');
  readonly iconSize = input(44);
  readonly tone = input<'forest' | 'ink' | 'leaf' | 'laurel'>('forest');
  readonly eager = input(false);

  protected readonly failed = signal(false);
  protected readonly rays = Array.from({ length: 16 }, (_, i) => i * 22.5);

  constructor() {
    // Nouvelle image : on retente le chargement.
    effect(() => {
      this.src();
      this.failed.set(false);
    });
  }
}
