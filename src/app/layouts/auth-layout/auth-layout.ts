import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink, RouterOutlet } from '@angular/router';
import { SITE } from '../../core/config/site.config';
import { ContentService } from '../../core/services/content.service';
import { Icon, Logo } from '../../shared/components';
import { CountUp } from '../../shared/directives';

// Écran partagé des pages de connexion : panneau vert et or à gauche, formulaire à droite.
@Component({
  selector: 'app-auth-layout',
  imports: [RouterOutlet, RouterLink, Logo, Icon, CountUp],
  template: `
    <div class="auth">
      <aside class="auth__panel">
        <svg class="auth__rays" viewBox="-220 -220 440 440" aria-hidden="true">
          <circle r="62" />
          @for (angle of rays; track angle) {
            <line x1="0" y1="-78" x2="0" [attr.y2]="$even ? -210 : -150" [attr.transform]="'rotate(' + angle + ')'" />
          }
        </svg>

        <app-logo [dark]="true" />

        <div class="auth__pitch">
          <span class="auth__kicker">Espace des membres</span>
          <h2>Bon retour parmi les leaders de la santé numérique.</h2>
          <ul>
            @for (b of benefits; track b; let i = $index) {
              <li [style.animation-delay.ms]="300 + i * 120"><app-icon name="check" [size]="16" />{{ b }}</li>
            }
          </ul>
        </div>

        <div class="auth__meter">
          <p>
            <strong [appCountUp]="figures()?.countries"></strong>
            <span>pays engagés sur {{ site.memberGoal }}</span>
          </p>
          <div class="auth__bar">
            <span [style.width.%]="((figures()?.countries ?? 0) / site.memberGoal) * 100"></span>
          </div>
          <p class="auth__note">
            Pas encore membre ? L'accès est ouvert après validation de votre demande par le bureau.
            <a routerLink="/adhesion">Demander mon adhésion</a>
          </p>
        </div>
      </aside>

      <main class="auth__main">
        <div class="auth__mobile-head">
          <app-logo [dark]="true" />
        </div>
        <a class="auth__back" routerLink="/">Retour au site</a>
        <div class="auth__box">
          <router-outlet />
        </div>
      </main>
    </div>
  `,
  styles: `
    .auth {
      min-height: 100vh;
      display: grid;
      background: var(--cream);
      @media (min-width: 900px) {
        grid-template-columns: minmax(380px, 1fr) 1fr;
      }
    }

    .auth__panel {
      position: sticky;
      top: 0;
      display: none;
      flex-direction: column;
      justify-content: space-between;
      gap: 40px;
      height: 100vh;
      padding: 44px 48px;
      overflow: hidden;
      color: rgba(255, 255, 255, 0.8);
      background:
        radial-gradient(90% 60% at 100% 0%, rgba(47, 143, 58, 0.3), transparent 60%),
        linear-gradient(180deg, var(--forest), var(--forest-deep));
      box-shadow: inset -3px 0 0 var(--laurel);
      @media (min-width: 900px) {
        display: flex;
      }
      > * {
        position: relative;
      }
    }
    .auth__rays {
      position: absolute !important;
      right: -200px;
      bottom: -200px;
      width: 560px;
      height: 560px;
      opacity: 0.14;
      animation: spin 160s linear infinite;
      circle,
      line {
        fill: none;
        stroke: var(--laurel-light);
        stroke-width: 1.2;
      }
    }
    .auth__kicker {
      display: inline-block;
      margin-bottom: 16px;
      font-size: 0.78rem;
      font-weight: 600;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--laurel-light);
    }
    .auth__pitch {
      h2 {
        max-width: 480px;
        margin-bottom: 28px;
        color: var(--white);
        font-size: clamp(2rem, 3.2vw, 2.8rem);
      }
      ul {
        list-style: none;
        margin: 0;
        padding: 0;
      }
      li {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 7px 0;
        animation: rise 0.7s var(--ease-out) both;
      }
      app-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 26px;
        height: 26px;
        border-radius: 50%;
        background: rgba(201, 164, 58, 0.18);
        color: var(--laurel-light);
      }
    }
    .auth__meter {
      max-width: 440px;
      p {
        display: flex;
        align-items: baseline;
        gap: 10px;
        margin: 0 0 12px;
      }
      strong {
        font-family: var(--font-title);
        font-size: 3rem;
        font-weight: 600;
        line-height: 1;
        color: var(--white);
      }
    }
    .auth__bar {
      height: 6px;
      margin-bottom: 24px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.1);
      overflow: hidden;
      span {
        display: block;
        height: 100%;
        border-radius: inherit;
        background: linear-gradient(90deg, var(--leaf), var(--laurel), var(--laurel-light));
        transition: width 1.6s var(--ease-out) 0.3s;
      }
    }
    .auth__meter .auth__note {
      display: block;
      padding: 16px 18px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: var(--radius-md);
      background: rgba(255, 255, 255, 0.04);
      font-size: 0.88rem;
      a {
        display: inline-block;
        margin-top: 6px;
        color: var(--laurel-light);
        font-weight: 600;
        text-underline-offset: 3px;
      }
    }

    .auth__main {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 32px 20px 48px;
    }
    .auth__mobile-head {
      align-self: stretch;
      margin: -32px -20px 32px;
      padding: 16px 20px;
      background: var(--forest-deep);
      box-shadow: inset 0 -2px 0 var(--laurel);
      @media (min-width: 900px) {
        display: none;
      }
    }
    .auth__back {
      position: absolute;
      top: 28px;
      right: 32px;
      display: none;
      font-size: 0.88rem;
      font-weight: 600;
      text-decoration: none;
      color: var(--muted);
      &:hover {
        color: var(--forest);
      }
      @media (min-width: 900px) {
        display: block;
      }
    }
    .auth__box {
      width: 100%;
      max-width: 420px;
      animation: rise 0.7s var(--ease-out) both;
    }

    @keyframes rise {
      from {
        opacity: 0;
        transform: translateY(14px);
      }
    }
    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthLayout {
  protected readonly site = SITE;
  protected readonly figures = toSignal(inject(ContentService).keyFigures());
  protected readonly rays = Array.from({ length: 48 }, (_, i) => i * 7.5);
  protected readonly benefits = [
    'Annuaire des responsables du continent',
    'Documents réservés et commissions thématiques',
    'Inscriptions prioritaires aux événements',
  ];
}
