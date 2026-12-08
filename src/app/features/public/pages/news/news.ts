import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ContentService } from '../../../../core/services/content.service';
import { NewsCard } from '../../components/news-card';
import { TranslatePipe } from '../../../../core/i18n';
import { Pagination, Skeleton } from '../../../../shared/components';
import { Pager } from '../../../../shared/utils';

@Component({
  selector: 'app-news-page',
  imports: [NewsCard, TranslatePipe, Pagination, Skeleton],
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
        @if (!loaded()) {
          <app-skeleton variant="cards" [count]="3" />
        } @else {
          <div class="grid grid--3" #top>
            @for (item of pager.items(); track item.slug) {
              <app-news-card [item]="item" />
            }
          </div>
          <app-pagination [pager]="pager" [translated]="true" [anchor]="top" />
        }
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NewsPage {
  private readonly loadedNews = toSignal(inject(ContentService).news());
  private readonly news = computed(() => this.loadedNews() ?? []);
  protected readonly loaded = computed(() => this.loadedNews() !== undefined);
  protected readonly category = signal('Toutes');
  protected readonly categories = computed(() => ['Toutes', ...new Set(this.news().map((n) => n.category))]);
  protected readonly filtered = computed(() =>
    this.category() === 'Toutes' ? this.news() : this.news().filter((n) => n.category === this.category()),
  );
  protected readonly pager = new Pager(this.filtered, 6);
}
