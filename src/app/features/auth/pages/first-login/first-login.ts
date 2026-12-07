import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

// Création du mot de passe après validation de la demande (lien reçu par e-mail).
@Component({
  selector: 'app-first-login-page',
  imports: [FormsModule, RouterLink],
  template: `
    <h1 style="font-size: 2rem">Créer mon mot de passe</h1>
    @if (done()) {
      <div class="alert" style="margin: 24px 0">Votre mot de passe est enregistré. Bienvenue dans le réseau.</div>
      <a class="btn btn--primary btn--block" routerLink="/connexion">Me connecter</a>
    } @else {
      <p class="muted">Votre demande a été validée par le bureau. Choisissez un mot de passe pour accéder à votre espace.</p>
      <form (ngSubmit)="submit()" style="margin-top: 24px">
        <div class="field">
          <label for="p1">Mot de passe</label>
          <input id="p1" name="p1" type="password" [ngModel]="password()" (ngModelChange)="password.set($event)" autocomplete="new-password" />
          <ul class="rules">
            @for (r of rules(); track r.label) {
              <li [class.ok]="r.ok">{{ r.label }}</li>
            }
          </ul>
        </div>
        <div class="field" [class.has-error]="confirm() && confirm() !== password()">
          <label for="p2">Confirmer</label>
          <input id="p2" name="p2" type="password" [ngModel]="confirm()" (ngModelChange)="confirm.set($event)" autocomplete="new-password" />
          @if (confirm() && confirm() !== password()) {
            <span class="error">Les deux mots de passe sont différents.</span>
          }
        </div>
        <button class="btn btn--dark btn--block" type="submit" [disabled]="!valid()">Enregistrer</button>
      </form>
    }
  `,
  styles: `
    .rules {
      list-style: none;
      padding: 0;
      margin: 6px 0 0;
      font-size: 0.8rem;
      color: var(--muted);
      li::before {
        content: '';
        display: inline-block;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--line);
        margin-right: 8px;
      }
      .ok {
        color: var(--green-text);
        &::before {
          background: var(--green);
        }
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FirstLoginPage {
  private readonly auth = inject(AuthService);
  readonly jeton = input('');

  protected readonly password = signal('');
  protected readonly confirm = signal('');
  protected readonly done = signal(false);

  protected readonly rules = computed(() => {
    const p = this.password();
    return [
      { label: '8 caractères minimum', ok: p.length >= 8 },
      { label: 'Une majuscule', ok: /[A-Z]/.test(p) },
      { label: 'Un chiffre', ok: /\d/.test(p) },
    ];
  });
  protected readonly valid = computed(() => this.rules().every((r) => r.ok) && this.password() === this.confirm());

  submit() {
    this.auth.setPassword(this.jeton() || 'demo', this.password()).subscribe(() => this.done.set(true));
  }
}
