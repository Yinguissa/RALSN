import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { ContentService } from '../../../../core/services/content.service';
import { Cover } from '../../components/cover';
import { Reveal } from '../../../../shared/directives';
import { TranslatePipe } from '../../../../core/i18n';

const TONES = ['forest', 'ink', 'leaf', 'forest', 'ink', 'leaf'] as const;

@Component({
  selector: 'app-commissions-page',
  imports: [RouterLink, Cover, Reveal, TranslatePipe],
  template: `
    <section class="page-hero">
      <div class="container">
        <ol class="breadcrumb">
          <li><a routerLink="/">{{ 'crumb.home' | t }}</a></li>
          <li aria-current="page">{{ 'nav.commissions' | t }}</li>
        </ol>
        <span class="eyebrow">{{ 'page.commissions.eyebrow' | t }}</span>
        <h1>{{ 'page.commissions.title' | t }}</h1>
        <p class="lead">{{ 'page.commissions.lead' | t }}</p>
      </div>
    </section>

    <section class="section section--white">
      <div class="container">
        <div class="grid grid--2">
          @for (c of commissions(); track c.slug; let i = $index) {
            <a class="commission" [routerLink]="['/commissions', c.slug]" appReveal [revealDelay]="(i % 2) * 90">
              <app-cover class="commission__image" [src]="c.image" [icon]="c.icon" [tone]="tones[i % tones.length]" />
              <div class="commission__body">
                <div class="commission__title">
                  <span class="commission__number">{{ number(i) }}</span>
                  <h3>{{ c.name }}</h3>
                </div>
                <p>{{ c.mission }}</p>
                <span class="commission__more">{{ 'page.commissions.more' | t }} <span aria-hidden="true">→</span></span>
              </div>
            </a>
          }
        </div>

        <div class="contribute" appReveal>
          <div>
            <h3>{{ 'page.commissions.ctaTitle' | t }}</h3>
            <p>{{ 'page.commissions.ctaText' | t }}</p>
          </div>
          <a class="btn btn--brand" routerLink="/adhesion">{{ 'nav.join' | t }}</a>
        </div>
      </div>
    </section>
  `,
  styles: `
    .commission {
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
      &:hover .commission__more {
        gap: 10px;
      }
    }
    .commission__image {
      aspect-ratio: 16 / 9;
    }
    .commission__body {
      display: flex;
      flex-direction: column;
      gap: 12px;
      flex: 1;
      padding: 24px;
      @media (min-width: 900px) {
        padding: 28px 32px 32px;
      }
      p {
        margin: 0;
        color: var(--muted);
      }
    }
    .commission__title {
      display: flex;
      align-items: baseline;
      gap: 14px;
      h3 {
        margin: 0;
        font-size: 1.2rem;
        line-height: 1.3;
      }
    }
    .commission__number {
      flex-shrink: 0;
      font-family: var(--font-title);
      font-size: 1.5rem;
      font-weight: 700;
      line-height: 1;
      color: var(--laurel);
    }
    .commission__more {
      display: inline-flex;
      gap: 6px;
      margin-top: auto;
      padding-top: 6px;
      font-size: 0.9rem;
      font-weight: 600;
      color: var(--green-text);
      transition: gap 0.2s var(--ease-out);
    }
    .contribute {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
      margin-top: 48px;
      padding: 28px;
      border-radius: var(--radius-lg);
      background: var(--cream);
      @media (min-width: 900px) {
        padding: 36px 40px;
      }
      h3 {
        margin: 0 0 6px;
        font-size: 1.3rem;
      }
      p {
        margin: 0;
        max-width: 620px;
        color: var(--muted);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommissionsPage {
  protected readonly commissions = toSignal(inject(ContentService).poles(), { initialValue: [] });
  protected readonly tones = TONES;
  protected number(i: number) {
    return String(i + 1).padStart(2, '0');
  }
}
