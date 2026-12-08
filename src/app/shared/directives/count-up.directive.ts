import { DestroyRef, Directive, ElementRef, afterNextRender, effect, inject, input } from '@angular/core';
import { prefersReducedMotion, stopWatching, whenInView } from './in-view';

// Fait défiler un nombre de 0 jusqu'à sa valeur quand il apparaît à l'écran.
// L'élément hôte doit être vide : la directive écrit le texte elle-même.
//
//   <strong [appCountUp]="figures()?.members"></strong>
//   <span [appCountUp]="72" countSuffix=" %"></span>
@Directive({
  selector: '[appCountUp]',
  host: { class: 'count-up' },
})
export class CountUp {
  readonly appCountUp = input<number | null | undefined>(0);
  /** Durée de l'animation en millisecondes. */
  readonly countDuration = input(1800);
  readonly countSuffix = input('');

  private readonly el: HTMLElement = inject(ElementRef).nativeElement;
  private readonly format = new Intl.NumberFormat('fr-FR');
  private visible = false;
  private current = 0;
  private frame = 0;

  constructor() {
    this.write(0);

    // Si la valeur arrive ou change après l'apparition, on anime vers la nouvelle valeur.
    effect(() => {
      const target = this.appCountUp() ?? 0;
      if (this.visible) this.animateTo(target);
    });

    afterNextRender(() =>
      whenInView(this.el, () => {
        this.visible = true;
        this.animateTo(this.appCountUp() ?? 0);
      }),
    );

    inject(DestroyRef).onDestroy(() => {
      cancelAnimationFrame(this.frame);
      stopWatching(this.el);
    });
  }

  private animateTo(target: number): void {
    cancelAnimationFrame(this.frame);
    if (prefersReducedMotion() || target === this.current) {
      this.write(target);
      return;
    }

    const from = this.current;
    const duration = this.countDuration();
    const start = performance.now();
    this.el.classList.add('is-counting');

    const step = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      // Départ rapide, arrivée très douce : on voit les derniers chiffres se poser.
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      this.write(Math.round(from + (target - from) * eased));
      if (t < 1) {
        this.frame = requestAnimationFrame(step);
      } else {
        this.el.classList.remove('is-counting');
      }
    };
    this.frame = requestAnimationFrame(step);
  }

  private write(value: number): void {
    this.current = value;
    this.el.textContent = this.format.format(value) + this.countSuffix();
  }
}
