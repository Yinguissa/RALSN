import { Directive, ElementRef, afterNextRender, inject, input, DestroyRef } from '@angular/core';
import { stopWatching, whenInView } from './in-view';

// Fait apparaître un élément quand il entre à l'écran.
//
//   <div appReveal>...</div>                 montée douce
//   <div appReveal="fade">...</div>          fondu seul
//   <div appReveal [revealDelay]="120">      décalage en ms (pour enchaîner une liste)
//
// Le style est dans src/styles/_motion.scss.
@Directive({
  selector: '[appReveal]',
  host: {
    class: 'reveal',
    '[class.reveal--fade]': "appReveal() === 'fade'",
    '[class.reveal--scale]': "appReveal() === 'scale'",
    '[style.--reveal-delay]': "revealDelay() + 'ms'",
  },
})
export class Reveal {
  readonly appReveal = input<'' | 'up' | 'fade' | 'scale'>('');
  readonly revealDelay = input(0);

  constructor() {
    const el: HTMLElement = inject(ElementRef).nativeElement;
    afterNextRender(() => whenInView(el, () => el.classList.add('is-visible')));
    inject(DestroyRef).onDestroy(() => stopWatching(el));
  }
}
