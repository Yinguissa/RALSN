import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NewsItem } from '../../../core/models';

@Component({
  selector: 'app-news-card',
  imports: [RouterLink, DatePipe],
  template: `
    <a class="news" [routerLink]="['/actualites', item().slug]">
      <div class="placeholder-img" [class]="'placeholder-img placeholder-img--' + item().tone">Photo à venir</div>
      <span class="meta">{{ item().category }}, {{ item().date | date: 'd MMMM y' }}</span>
      <h3>{{ item().title }}</h3>
    </a>
  `,
  styles: `
    .news {
      display: block;
      text-decoration: none;
      &:hover h3 {
        text-decoration: underline;
      }
    }
    .meta {
      display: block;
      margin: 14px 0 6px;
      font-size: 0.8rem;
      color: var(--muted);
    }
    h3 {
      font-size: 1.1rem;
      margin: 0;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NewsCard {
  readonly item = input.required<NewsItem>();
}
