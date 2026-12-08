import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-forgot-password-page',
  imports: [FormsModule, RouterLink],
  template: `
    <h1 style="font-size: 2rem">Mot de passe oublié</h1>
    @if (sent()) {
      <div class="alert" style="margin: 24px 0">
        Si un compte existe pour {{ email }}, un lien de réinitialisation vient d'être envoyé. Il reste valable 30 minutes.
      </div>
      <a class="btn btn--brand btn--block" routerLink="/connexion">Retour à la connexion</a>
    } @else {
      <p class="muted">Saisissez votre e-mail. Nous vous envoyons un lien pour choisir un nouveau mot de passe.</p>
      <form (ngSubmit)="submit()" style="margin-top: 24px">
        <div class="field">
          <label for="f-email">E-mail</label>
          <input id="f-email" name="email" type="email" [(ngModel)]="email" required autocomplete="email" />
        </div>
        <button class="btn btn--brand btn--block" type="submit" [disabled]="!email.includes('@')">Envoyer le lien</button>
      </form>
      <p class="small" style="margin-top: 20px"><a class="link" routerLink="/connexion">Retour à la connexion</a></p>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForgotPasswordPage {
  private readonly auth = inject(AuthService);
  protected email = '';
  protected readonly sent = signal(false);

  submit() {
    this.auth.requestPasswordReset(this.email).subscribe(() => this.sent.set(true));
  }
}
