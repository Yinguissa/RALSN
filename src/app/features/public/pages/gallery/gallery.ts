import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { ContentService } from '../../../../core/services/content.service';
import { I18nService, TranslatePipe } from '../../../../core/i18n';
import { Skeleton } from '../../../../shared/components';
import { Reveal } from '../../../../shared/directives';
import { Cover } from '../../components/cover';

const TONES = ['forest', 'ink', 'leaf', 'laurel'] as const;

@Component({
  selector: 'app-gallery-page',
  imports: [RouterLink, DatePipe, Cover, Reveal, Skeleton, TranslatePipe],
  template: `
    <section class="page-hero">
      <div class="container">
        <ol class="breadcrumb">
          <li><a routerLink="/">{{ 'crumb.home' | t }}</a></li>
          <li aria-current="page">{{ 'nav.gallery' | t }}</li>
        </ol>
        <span class="eyebrow">{{ 'page.gallery.eyebrow' | t }}</span>
        <h1>{{ 'page.gallery.title' | t }}</h1>
        <p class="lead">{{ 'page.gallery.lead' | t }}</p>
      </div>
    </section>

    <section class="section section--white">
      <div class="container">
        @if (!loaded()) {
          <app-skeleton variant="cards" [count]="2" />
        } @else if (albums().length) {
          <div class="grid grid--2">
            @for (a of albums(); track a.slug; let i = $index) {
              <a class="album" [routerLink]="['/galerie', a.slug]" appReveal [revealDelay]="(i % 2) * 90">
                <div class="album__image">
                  <app-cover [src]="a.photos[a.cover ?? 0]?.thumb ?? a.photos[a.cover ?? 0]?.src" [alt]="a.title" icon="image" [tone]="tones[i % tones.length]" />
                  <span class="album__count">{{ 'page.gallery.count' | t: { n: a.photos.length } }}</span>
                </div>
                <div class="album__body">
                  <span class="album__date">{{ a.date | date: 'd MMMM y' : undefined : i18n.locale() }}</span>
                  <h3>{{ a.title }}</h3>
                  <p class="album__place">{{ a.place }}</p>
                  @if (a.summary) {
                    <p class="album__summary">{{ a.summary }}</p>
                  }
                </div>
              </a>
            }
          </div>
        } @else {
          <div class="empty card card--cream">
            <strong>{{ 'page.gallery.empty' | t }}</strong>
          </div>
        }
      </div>
    </section>
  `,
  styles: `
    .album {
      display: flex;
      flex-direction: column;
      height: 100%;
      overflow: hidden;
      border-radius: var(--radius-lg);
      border: 1px solid var(--line);
      background: var(--white);
      text-decoration: none;
      transition:
        border-color 0.2s,
        box-shadow 0.25s var(--ease-out),
        transform 0.25s var(--ease-out);

      &:hover {
        border-color: var(--forest-line);
        box-shadow: 0 18px 40px -24px rgba(11, 59, 38, 0.45);
        transform: translateY(-3px);
      }
      &:hover app-cover ::ng-deep img {
        transform: scale(1.04);
      }
    }
    .album__image {
      position: relative;
      app-cover {
        aspect-ratio: 16 / 10;
      }
    }
    .album__count {
      position: absolute;
      right: 14px;
      bottom: 14px;
      padding: 5px 12px;
      border-radius: var(--radius-pill);
      background: rgba(7, 40, 24, 0.78);
      backdrop-filter: blur(6px);
      color: var(--white);
      font-size: 0.78rem;
      font-weight: 600;
    }
    .album__body {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 22px 24px 26px;
      h3 {
        margin: 0;
        font-size: 1.2rem;
        line-height: 1.3;
      }
      p {
        margin: 0;
      }
    }
    .album__date {
      font-size: 0.76rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--green-text);
    }
    .album__place {
      font-size: 0.88rem;
      color: var(--muted);
    }
    .album__summary {
      font-size: 0.9rem;
      color: var(--muted);
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GalleryPage {
  protected readonly i18n = inject(I18nService);
  private readonly data = toSignal(inject(ContentService).albums());
  protected readonly loaded = computed(() => this.data() !== undefined);
  protected readonly albums = computed(() => this.data() ?? []);
  protected readonly tones = TONES;
}
