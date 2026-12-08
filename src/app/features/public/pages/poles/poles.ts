import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { ContentService } from '../../../../core/services/content.service';
import { PoleCard } from '../../components/pole-card';
import { Reveal } from '../../../../shared/directives';
import { TranslatePipe } from '../../../../core/i18n';

@Component({
  selector: 'app-poles-page',
  imports: [RouterLink, PoleCard, Reveal, TranslatePipe],
  template: `
    <section class="page-hero">
      <div class="container">
        <span class="eyebrow">{{ 'page.poles.eyebrow' | t }}</span>
        <h1>{{ 'page.poles.title' | t }}</h1>
        <p class="lead">{{ 'page.poles.lead' | t }}</p>
      </div>
    </section>
    <section class="section section--dark">
      <div class="container grid grid--3">
        @for (pole of poles(); track pole.slug) {
          <app-pole-card [pole]="pole" appReveal [revealDelay]="($index % 3) * 90" />
        }
      </div>
    </section>
    <section class="section section--tight">
      <div class="container row">
        <p class="lead" style="margin: 0; flex: 1">Vous voulez contribuer à un pôle ?</p>
        <a class="btn btn--dark" routerLink="/adhesion">Demander mon adhésion</a>
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PolesPage {
  protected readonly poles = toSignal(inject(ContentService).poles(), { initialValue: [] });
}
