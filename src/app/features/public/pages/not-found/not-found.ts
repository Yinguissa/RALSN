import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink],
  template: `
    <section class="section">
      <div class="container" style="max-width: 560px; text-align: center">
        <p class="eyebrow">Erreur 404</p>
        <h1 style="font-size: clamp(2rem, 5vw, 2.8rem)">Cette page n'existe pas.</h1>
        <p class="lead">Elle a peut-être été déplacée. Les liens ci-dessous vous remettent sur la bonne voie.</p>
        <div class="row" style="justify-content: center; margin-top: 24px">
          <a class="btn btn--dark" routerLink="/">Accueil</a>
          <a class="btn btn--outline" routerLink="/evenements">Événements</a>
          <a class="btn btn--outline" routerLink="/contact">Contact</a>
        </div>
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundPage {}
