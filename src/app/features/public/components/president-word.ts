import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../core/i18n';
import { mediaUrl } from '../../../core/services/api';
import { AppearanceService, Localized } from '../../../core/services/appearance.service';
import { Icon } from '../../../shared/components';
import { Reveal } from '../../../shared/directives';

// Mot du président, sur la page d'accueil. Tout se règle dans Back-office > Apparence.
// La photo arrive en deux tailles (480 px pour les téléphones, 900 px sinon), avec sa place réservée :
// la page ne saute pas pendant le chargement, et l'image apparaît en fondu une fois prête.
@Component({
  selector: 'app-president-word',
  imports: [Icon, Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (word(); as w) {
      <section class="section pw" aria-labelledby="pw-title">
        <div class="container pw__grid" [class.no-photo]="!w.photo">
          <div class="pw__text">
            <span class="eyebrow" appReveal>{{ en() ? 'Editorial' : 'Éditorial' }}</span>
            <h2 id="pw-title" appReveal>{{ w.title }}</h2>

            @if (w.quote) {
              <blockquote class="pw__quote" appReveal [revealDelay]="80">
                <svg class="pw__mark" viewBox="0 0 48 36" aria-hidden="true">
                  <path d="M0 36V22C0 9.6 6.8 2.2 19 0l2 5.6C14.4 7.6 11 11.4 10.6 17H20v19H0Zm27 0V22C27 9.6 33.8 2.2 46 0l2 5.6C41.4 7.6 38 11.4 37.6 17H47v19H27Z" />
                </svg>
                <p>{{ w.quote }}</p>
              </blockquote>
            }

            <div class="pw__body" appReveal [revealDelay]="140">
              @for (p of w.text; track $index) {
                <p>{{ p }}</p>
              }
              @if (w.more.length) {
                <div class="pw__more" [class.is-open]="open()" [attr.aria-hidden]="!open()" id="pw-more">
                  <div>
                    @for (p of w.more; track $index) {
                      <p>{{ p }}</p>
                    }
                  </div>
                </div>
              }
            </div>

            <footer class="pw__sign" appReveal [revealDelay]="200">
              <div>
                <strong>{{ w.name }}</strong>
                <span>{{ w.role }}</span>
              </div>
              @if (w.more.length) {
                <button type="button" class="pw__btn" [class.is-open]="open()" (click)="open.set(!open())" aria-controls="pw-more" [attr.aria-expanded]="open()">
                  {{ open() ? (en() ? 'Show less' : 'Réduire') : en() ? 'Read more' : 'Lire la suite' }}
                  <app-icon name="arrow" [size]="16" />
                </button>
              }
            </footer>
          </div>

          @if (w.photo; as ph) {
            <figure class="pw__photo" appReveal [revealDelay]="120">
              <div class="pw__frame" [style.aspect-ratio]="ph.width + ' / ' + ph.height" [class.is-loaded]="loaded()">
                <img
                  [src]="ph.url"
                  [srcset]="ph.srcset"
                  sizes="(min-width: 900px) 440px, (min-width: 600px) 380px, 300px"
                  [width]="ph.width"
                  [height]="ph.height"
                  [alt]="w.name"
                  loading="lazy"
                  decoding="async"
                  (load)="loaded.set(true)"
                />
              </div>
              <figcaption>
                <span class="pw__dot"></span>
                <span>{{ w.name }}</span>
              </figcaption>
            </figure>
          }
        </div>
      </section>
    }
  `,
  styles: `
    .pw {
      position: relative;
      overflow: hidden;
    }
    .pw__grid {
      display: grid;
      gap: 40px;
      align-items: center;
      @media (min-width: 900px) {
        grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.9fr);
        gap: 72px;
      }
      &.no-photo {
        grid-template-columns: minmax(0, 820px);
      }
    }
    .pw__text {
      order: 2;
      @media (min-width: 900px) {
        order: 1;
      }
    }
    h2 {
      margin: 8px 0 28px;
      font-size: clamp(2rem, 4vw, 3rem);
      line-height: 1.05;
      letter-spacing: -0.02em;
      color: var(--forest);
    }

    .pw__quote {
      position: relative;
      margin: 0 0 28px;
      padding: 4px 0 4px 28px;
      border-left: 4px solid var(--laurel);
      p {
        position: relative;
        z-index: 1;
        margin: 0;
        font-family: var(--font-title);
        font-size: clamp(1.2rem, 2.2vw, 1.55rem);
        font-weight: 600;
        line-height: 1.4;
        color: var(--ink);
      }
    }
    .pw__mark {
      position: absolute;
      top: -34px;
      right: 0;
      z-index: 0;
      width: 64px;
      fill: var(--laurel);
      opacity: 0.18;
    }

    .pw__body p {
      margin: 0 0 18px;
      font-size: 1.05rem;
      line-height: 1.8;
      color: var(--muted);
    }
    .pw__more {
      display: grid;
      grid-template-rows: 0fr;
      opacity: 0;
      transition:
        grid-template-rows 0.45s ease,
        opacity 0.35s ease;
      > div {
        overflow: hidden;
      }
      &.is-open {
        grid-template-rows: 1fr;
        opacity: 1;
      }
    }

    .pw__sign {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 18px;
      margin-top: 12px;
      padding-top: 24px;
      border-top: 1px solid var(--line);
      strong {
        display: block;
        font-family: var(--font-title);
        font-size: 1.2rem;
        color: var(--forest);
      }
      span {
        color: var(--muted-light);
      }
    }
    .pw__btn {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      min-height: 48px;
      padding: 0 24px;
      border: 0;
      border-radius: 999px;
      background: var(--forest);
      color: var(--white);
      font: inherit;
      font-weight: 600;
      cursor: pointer;
      box-shadow: 0 10px 24px -12px var(--forest);
      transition:
        background 0.2s,
        transform 0.15s;
      app-icon {
        transition: transform 0.3s;
      }
      &:hover {
        background: var(--forest-deep);
        app-icon {
          transform: translateX(3px);
        }
      }
      &:active {
        transform: scale(0.97);
      }
      &.is-open app-icon {
        transform: rotate(-90deg);
      }
      &:focus-visible {
        outline: 3px solid var(--laurel-light);
        outline-offset: 3px;
      }
    }

    .pw__photo {
      order: 1;
      position: relative;
      margin: 0 auto;
      width: 100%;
      max-width: 300px;
      @media (min-width: 600px) {
        max-width: 380px;
      }
      @media (min-width: 900px) {
        order: 2;
        max-width: 440px;
      }
      /* Cadre doré décalé derrière la photo */
      &::before {
        content: '';
        position: absolute;
        inset: 14px -12px -12px 14px;
        @media (min-width: 900px) {
          inset: 22px -18px -18px 22px;
        }
        border: 2px solid var(--laurel);
        border-radius: 32px;
        opacity: 0.55;
      }
      /* Trame de points */
      &::after {
        content: '';
        position: absolute;
        top: -26px;
        left: -26px;
        width: 120px;
        height: 120px;
        background-image: radial-gradient(var(--laurel) 1.6px, transparent 1.8px);
        background-size: 16px 16px;
        opacity: 0.35;
        z-index: -1;
      }
      figcaption {
        position: absolute;
        left: 18px;
        bottom: 18px;
        display: inline-flex;
        align-items: center;
        gap: 10px;
        padding: 10px 16px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.82);
        backdrop-filter: blur(10px);
        font-weight: 600;
        font-size: 0.9rem;
        color: var(--forest);
        box-shadow: 0 8px 20px -10px rgba(0, 0, 0, 0.35);
      }
    }
    .pw__dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--laurel);
      box-shadow: 0 0 0 4px var(--laurel-soft);
    }
    .pw__frame {
      position: relative;
      overflow: hidden;
      border-radius: 28px;
      background: linear-gradient(110deg, var(--cream) 30%, var(--laurel-soft) 50%, var(--cream) 70%);
      background-size: 250% 100%;
      animation: pw-wait 1.4s linear infinite;
      box-shadow: 0 30px 60px -28px rgba(7, 40, 24, 0.45);
      img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
        opacity: 0;
        transform: scale(1.04);
        transition:
          opacity 0.6s ease,
          transform 1.2s ease;
      }
      &.is-loaded {
        animation: none;
        img {
          opacity: 1;
          transform: none;
        }
      }
    }
    @keyframes pw-wait {
      to {
        background-position: -150% 0;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .pw__frame,
      .pw__frame img,
      .pw__more {
        animation: none;
        transition: none;
      }
    }
  `,
})
export class PresidentWord {
  private readonly appearance = inject(AppearanceService);
  private readonly i18n = inject(I18nService);

  protected readonly open = signal(false);
  protected readonly loaded = signal(false);
  protected readonly en = computed(() => this.i18n.lang() === 'en');

  /** Contenu prêt à afficher dans la langue du visiteur, ou null si la section est cachée. */
  protected readonly word = computed(() => {
    const p = this.appearance.settings().president;
    const pick = (t: Localized) => ((this.en() && t.en.trim()) || t.fr).trim();
    const paragraphs = (t: Localized) =>
      pick(t)
        .split(/\n\s*\n/)
        .map((s) => s.trim())
        .filter(Boolean);
    const text = paragraphs(p.text);
    const quote = pick(p.quote);
    // Visible dès qu'il y a un nom et au moins la phrase mise en avant ou le texte.
    if (!p.enabled || !p.name.trim() || (!text.length && !quote)) return null;
    const photo = p.photo
      ? {
          ...p.photo,
          url: mediaUrl(p.photo.url)!,
          srcset: `${mediaUrl(p.photo.thumb)} 480w, ${mediaUrl(p.photo.url)} ${p.photo.width}w`,
        }
      : null;
    return { title: pick(p.title), quote, text, more: paragraphs(p.more), name: p.name.trim(), role: pick(p.role), photo };
  });
}
