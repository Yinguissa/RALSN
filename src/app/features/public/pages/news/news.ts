import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ContentService } from '../../../../core/services/content.service';
import { NewsCard } from '../../components/news-card';
import { TranslatePipe } from '../../../../core/i18n';

@Component({
  selector: 'app-news-page',
  imports: [NewsCard, TranslatePipe],
  template: `
    <section class="page-hero">
      <div class="container">
        <span class="eyebrow">{{ 'page.news.eyebrow' | t }}</span>
        <h1>{{ 'page.news.title' | t }}</h1>
        <p class="lead">{{ 'page.news.lead' | t }}</p>
      </div>
    </section>
    <section class="section section--tight">
      <div class="container">
        <div class="chips" style="margin-bottom: 28px">
          @for (c of categories(); track c) {
            <button type="button" class="chip" [class.is-active]="category() === c" (click)="category.set(c)">{{ c }}</button>
          }
        </div>
        <div class="grid grid--3">
          @for (item of filtered(); track item.slug) {
            <app-news-card [item]="item" />
          }
        </div>
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NewsPage {
  private readonly news = toSignal(inject(ContentService).news(), { initialValue: [] });
  protected readonly category = signal('Toutes');
  protected readonly categories = computed(() => ['Toutes', ...new Set(this.news().map((n) => n.category))]);
  protected readonly filtered = computed(() =>
    this.category() === 'Toutes' ? this.news() : this.news().filter((n) => n.category === this.category()),
  );
}
