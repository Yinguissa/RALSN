import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { Logo } from '../../shared/components';

// Écran partagé des pages de connexion : panneau de bienvenue et formulaire.
@Component({
  selector: 'app-auth-layout',
  imports: [RouterOutlet, RouterLink, Logo],
  template: `
    <div class="auth">
      <aside class="auth__panel on-dark">
        <app-logo [dark]="true" />
        <div>
          <h2>Bon retour parmi les leaders de la santé numérique.</h2>
          <p>Annuaire, documents réservés, pôles de travail et inscriptions aux événements.</p>
        </div>
        <p class="auth__note">
          Pas encore membre ? L'accès est ouvert après validation de votre demande par le bureau.
          <a class="link" routerLink="/adhesion">Demander mon adhésion</a>
        </p>
      </aside>
      <main class="auth__main">
        <div class="auth__mobile-logo"><app-logo /></div>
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
      @media (min-width: 900px) {
        grid-template-columns: 1fr 1fr;
      }
    }
    .auth__panel {
      display: none;
      background: var(--ink);
      color: var(--white);
      padding: 48px;
      flex-direction: column;
      justify-content: space-between;
      @media (min-width: 900px) {
        display: flex;
      }
      h2 {
        font-size: 2.4rem;
        max-width: 460px;
      }
      p {
        opacity: 0.8;
        max-width: 420px;
      }
    }
    .auth__note {
      font-size: 0.88rem;
      padding: 20px;
      border: 1px solid var(--ink-line);
      border-radius: var(--radius-md);
    }
    .auth__main {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 32px 20px;
    }
    .auth__mobile-logo {
      align-self: flex-start;
      margin-bottom: 40px;
      @media (min-width: 900px) {
        display: none;
      }
    }
    .auth__box {
      width: 100%;
      max-width: 420px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthLayout {}
