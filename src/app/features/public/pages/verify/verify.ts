import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CATEGORY_LABELS } from '../../../../core/models/labels';
import { MemberCategory } from '../../../../core/models';
import { mediaUrl } from '../../../../core/services/api';
import { CardCheck, CardService } from '../../../../core/services/card.service';
import { Icon } from '../../../../shared/components';

// Page ouverte par le QR code d'une carte de membre : dit si la carte est valide.
@Component({
  selector: 'app-verify-page',
  imports: [RouterLink, DatePipe, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="section vf">
      <div class="container vf__wrap">
        @if (loading()) {
          <div class="vf-card vf-card--wait"><span class="vf-spin"></span><p>Vérification de la carte…</p></div>
        } @else if (check(); as c) {
          <div class="vf-card" [attr.data-state]="c.status">
            <div class="vf-head">
              <span class="vf-badge">
                <app-icon [name]="c.status === 'valide' ? 'check' : c.status === 'suspendue' ? 'lock' : 'info'" [size]="26" />
              </span>
              <div>
                <h1>{{ headline() }}</h1>
                <p>Vérifié le {{ now | date: "d MMMM y 'à' HH:mm" }}</p>
              </div>
            </div>

            <div class="vf-id">
              @if (c.photo) {
                <img [src]="media(c.photo)" alt="" width="96" height="120" />
              } @else {
                <span class="vf-initials">{{ initials() }}</span>
              }
              <div>
                <strong>{{ c.name }}</strong>
                <span>{{ c.title }}</span>
                <span class="muted">{{ c.organization }}</span>
              </div>
            </div>

            <dl class="vf-facts">
              <div><dt>N° de membre</dt><dd>RALSN-{{ c.number }}</dd></div>
              <div><dt>Pays</dt><dd>{{ c.country }}</dd></div>
              <div><dt>Catégorie</dt><dd>{{ category() }}</dd></div>
              <div><dt>Membre depuis</dt><dd>{{ c.joinedAt | date: 'MMMM y' }}</dd></div>
              <div>
                <dt>Validité</dt>
                <dd>{{ c.validYear ? '31 décembre ' + c.validYear : 'Cotisation non réglée' }}</dd>
              </div>
            </dl>

            <p class="vf-foot">
              <app-icon name="shield" [size]="16" />
              Ces informations viennent directement du registre du Réseau Africain des Leaders de la Santé Numérique.
            </p>
          </div>
        } @else {
          <div class="vf-card" data-state="introuvable">
            <div class="vf-head">
              <span class="vf-badge"><app-icon name="close" [size]="26" /></span>
              <div>
                <h1>Carte introuvable</h1>
                <p>Ce code ne correspond à aucune carte de membre. La carte est peut-être falsifiée, ou le lien est incomplet.</p>
              </div>
            </div>
            <a class="btn btn--dark" routerLink="/contact">Contacter le secrétariat</a>
          </div>
        }
      </div>
    </section>
  `,
  styles: `
    .vf {
      min-height: 70vh;
    }
    .vf__wrap {
      display: flex;
      justify-content: center;
    }
    .vf-card {
      width: 100%;
      max-width: 560px;
      padding: 22px;
      @media (min-width: 600px) {
        padding: 32px;
      }
      border-radius: 28px;
      background: var(--white);
      border: 1px solid var(--line);
      border-top: 6px solid var(--green);
      box-shadow: 0 30px 60px -40px rgba(1, 26, 54, 0.45);
      animation: vf-in 0.4s ease;
      &[data-state='a-regulariser'] {
        border-top-color: var(--gold);
      }
      &[data-state='suspendue'],
      &[data-state='introuvable'] {
        border-top-color: var(--danger);
      }
      &--wait {
        display: flex;
        align-items: center;
        gap: 14px;
        border-top-color: var(--line);
        p {
          margin: 0;
        }
      }
    }
    .vf-head {
      display: flex;
      gap: 16px;
      align-items: flex-start;
      margin-bottom: 24px;
      h1 {
        margin: 0 0 4px;
        font-size: 1.6rem;
      }
      p {
        margin: 0;
        color: var(--muted);
      }
    }
    .vf-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: none;
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: var(--status-ok-bg);
      color: var(--status-ok-fg);
    }
    [data-state='a-regulariser'] .vf-badge {
      background: var(--status-new-bg);
      color: var(--status-new-fg);
    }
    [data-state='suspendue'] .vf-badge,
    [data-state='introuvable'] .vf-badge {
      background: var(--danger-soft);
      color: var(--danger);
    }
    .vf-id {
      display: flex;
      gap: 18px;
      align-items: center;
      padding: 18px;
      border-radius: 20px;
      background: var(--cream);
      img,
      .vf-initials {
        flex: none;
        width: 96px;
        height: 120px;
        border-radius: 14px;
        object-fit: cover;
        border: 3px solid var(--laurel);
      }
      .vf-initials {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: var(--white);
        font-family: var(--font-title);
        font-weight: 700;
        font-size: 2rem;
        color: var(--forest);
      }
      div {
        display: flex;
        flex-direction: column;
        gap: 3px;
        min-width: 0;
      }
      strong {
        font-family: var(--font-title);
        font-size: 1.3rem;
        color: var(--forest);
      }
    }
    .vf-facts {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px 20px;
      margin: 22px 0;
      dt {
        font-size: 0.75rem;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--muted-light);
      }
      dd {
        margin: 3px 0 0;
        font-weight: 600;
      }
    }
    .vf-foot {
      display: flex;
      gap: 8px;
      align-items: flex-start;
      margin: 0;
      padding-top: 16px;
      border-top: 1px solid var(--line);
      font-size: 0.85rem;
      color: var(--muted-light);
    }
    .vf-spin {
      width: 22px;
      height: 22px;
      border: 3px solid var(--line);
      border-top-color: var(--forest);
      border-radius: 50%;
      animation: vf-spin 0.7s linear infinite;
    }
    @keyframes vf-spin {
      to {
        transform: rotate(360deg);
      }
    }
    @keyframes vf-in {
      from {
        opacity: 0;
        transform: translateY(10px);
      }
    }
  `,
})
export class VerifyPage {
  protected readonly loading = signal(true);
  protected readonly check = signal<CardCheck | null>(null);
  protected readonly now = new Date();
  protected readonly media = mediaUrl;

  protected readonly headline = computed(() => {
    switch (this.check()?.status) {
      case 'valide':
        return 'Carte valide';
      case 'suspendue':
        return 'Adhésion suspendue';
      default:
        return 'Adhésion à régulariser';
    }
  });
  protected readonly category = computed(() => {
    const c = this.check()?.category ?? '';
    return CATEGORY_LABELS[c as MemberCategory] ?? c;
  });
  protected readonly initials = computed(() =>
    (this.check()?.name ?? '')
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join(''),
  );

  constructor() {
    const code = inject(ActivatedRoute).snapshot.paramMap.get('code') ?? '';
    inject(CardService)
      .verify(code)
      .subscribe({
        next: (c) => {
          this.check.set(c);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }
}
