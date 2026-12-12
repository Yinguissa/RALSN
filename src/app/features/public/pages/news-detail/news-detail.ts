import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { ContentService } from '../../../../core/services/content.service';
import { Youtube } from '../../../../shared/components';
import { Cover } from '../../components/cover';

@Component({
  selector: 'app-news-detail-page',
  imports: [RouterLink, DatePipe, Youtube, Cover],
  template: `
    @if (article(); as a) {
      <article class="section">
        <div class="container" style="max-width: 760px">
          <a class="link" routerLink="/actualites">Toutes les actualités</a>
          <p class="small muted" style="margin: 20px 0 8px">{{ a.category }}, {{ a.date | date: 'd MMMM y' }}</p>
          <h1 style="font-size: clamp(2rem, 5vw, 3rem)">{{ a.title }}</h1>
          <p class="lead">{{ a.excerpt }}</p>
          @if (a.video) {
            <app-youtube [id]="a.video" [title]="a.title" style="margin: 32px 0" />
          } @else if (a.image) {
            <app-cover [src]="a.image" [alt]="a.title" [eager]="true" style="margin: 32px 0; aspect-ratio: 16 / 9; border-radius: 16px" />
          } @else {
            <div [class]="'placeholder-img placeholder-img--' + a.tone" style="margin: 32px 0">Photo à venir</div>
          }
          @for (p of a.body; track $index) {
            <p>{{ p }}</p>
          }
          <div class="row" style="margin-top: 40px; padding-top: 24px; border-top: 1px solid var(--line)">
            <span class="small muted">Partager</span>
            <a class="chip" [href]="'https://www.linkedin.com/sharing/share-offsite/?url=' + url()" target="_blank" rel="noopener">LinkedIn</a>
            <a class="chip" [href]="'https://wa.me/?text=' + url()" target="_blank" rel="noopener">WhatsApp</a>
            <a class="chip" [href]="'https://www.facebook.com/sharer/sharer.php?u=' + url()" target="_blank" rel="noopener">Facebook</a>
          </div>
        </div>
      </article>
    } @else if (article() === null) {
      <section class="section">
        <div class="container empty">
          <strong>Article introuvable</strong>
          <a class="link" routerLink="/actualites">Voir les actualités</a>
        </div>
      </section>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NewsDetailPage {
  private readonly content = inject(ContentService);
  readonly slug = input.required<string>();
  protected readonly article = toSignal(
    toObservable(this.slug).pipe(switchMap((slug) => this.content.article(slug))),
  );
  protected readonly url = computed(() => encodeURIComponent(location.origin + '/actualites/' + this.slug()));
}
