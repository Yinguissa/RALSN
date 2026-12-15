import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { errorMessage } from '../../core/services/api';
import { AccountService } from '../../core/services/account.service';
import { Icon } from './icon';

// Réglage « Code de connexion par e-mail » (profil membre et Mon compte du back-office).
// Le changer demande le mot de passe actuel ; un e-mail prévient le titulaire à chaque changement.
@Component({
  selector: 'app-otp-setting',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="otp" [class.is-off]="enabled() === false">
      <span class="otp__ico"
        ><app-icon [name]="enabled() === false ? 'lock' : 'shield'" [size]="22"
      /></span>
      <div class="otp__text">
        <div class="otp__title">
          <strong>Code de connexion par e-mail</strong>
          @if (enabled() !== null) {
            <span class="otp__state">{{ enabled() ? 'Activé' : 'Désactivé' }}</span>
          }
        </div>
        <p>
          @if (enabled() === false) {
            Votre mot de passe suffit pour vous connecter. Nous vous conseillons de réactiver le
            code : il protège votre compte même si votre mot de passe est découvert.
          } @else {
            À chaque connexion, après le mot de passe, un code à 6 chiffres est envoyé à votre
            adresse e-mail. C'est la protection recommandée.
          }
        </p>
      </div>
      @if (!asking() && enabled() !== null) {
        <button
          type="button"
          class="btn btn--sm"
          [class.btn--outline]="enabled()"
          [class.btn--dark]="!enabled()"
          (click)="ask()"
        >
          {{ enabled() ? 'Désactiver' : 'Réactiver' }}
        </button>
      }
    </div>

    @if (asking()) {
      <form class="otp-confirm" (submit)="$event.preventDefault(); save()">
        @if (enabled()) {
          <p class="otp-warn">
            <app-icon name="info" [size]="16" />Sans le code, une personne qui connaît votre mot de
            passe peut entrer dans votre compte. Un e-mail vous confirmera ce changement.
          </p>
        }
        <label for="otp-pass">Confirmez avec votre mot de passe actuel</label>
        <div class="otp-confirm__row">
          <input
            id="otp-pass"
            type="password"
            autocomplete="current-password"
            [value]="password()"
            (input)="password.set($any($event.target).value)"
          />
          <button
            type="submit"
            class="btn btn--sm"
            [class.btn--danger]="enabled()"
            [class.btn--dark]="!enabled()"
            [disabled]="!password() || saving()"
          >
            {{
              saving() ? 'Enregistrement…' : enabled() ? 'Désactiver le code' : 'Réactiver le code'
            }}
          </button>
          <button type="button" class="btn btn--light btn--sm" (click)="cancel()">Annuler</button>
        </div>
        @if (error()) {
          <p class="otp-err" role="alert">{{ error() }}</p>
        }
      </form>
    }
    @if (done()) {
      <p class="otp-done" role="status"><app-icon name="check" [size]="16" />{{ done() }}</p>
    }
  `,
  styles: `
    .otp {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 14px;
      padding: 16px;
      border-radius: 18px;
      background: var(--status-ok-bg);
      &.is-off {
        background: var(--status-new-bg);
      }
      &__ico {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        width: 46px;
        height: 46px;
        border-radius: 14px;
        background: var(--white);
        color: var(--status-ok-fg);
      }
      &.is-off .otp__ico {
        color: var(--status-new-fg);
      }
      &__text {
        flex: 1 1 260px;
        min-width: 0;
        p {
          margin: 4px 0 0;
          font-size: 0.86rem;
          line-height: 1.5;
          color: var(--muted);
        }
      }
      &__title {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }
      &__state {
        padding: 2px 10px;
        border-radius: 999px;
        background: var(--white);
        font-size: 0.75rem;
        font-weight: 700;
        color: var(--status-ok-fg);
      }
      &.is-off .otp__state {
        color: var(--status-new-fg);
      }
    }
    .otp-confirm {
      margin-top: 12px;
      padding: 16px;
      border-radius: 18px;
      border: 1px solid var(--line);
      animation: otp-in 0.2s ease;
      label {
        display: block;
        margin-bottom: 8px;
        font-size: 0.88rem;
        font-weight: 600;
      }
      &__row {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        input {
          flex: 1 1 200px;
          min-width: 0;
          padding: 10px 14px;
          border: 1.5px solid var(--line);
          border-radius: 12px;
          font: inherit;
          &:focus {
            outline: none;
            border-color: var(--forest);
          }
        }
      }
    }
    .otp-warn {
      display: flex;
      gap: 8px;
      margin: 0 0 12px;
      font-size: 0.85rem;
      color: var(--status-new-fg);
      app-icon {
        flex: none;
        margin-top: 2px;
      }
    }
    .otp-err {
      margin: 8px 0 0;
      font-size: 0.85rem;
      color: var(--danger);
    }
    .otp-done {
      display: flex;
      align-items: center;
      gap: 6px;
      margin: 10px 0 0;
      font-size: 0.88rem;
      font-weight: 600;
      color: var(--status-ok-fg);
    }
    .btn--danger {
      background: var(--danger);
      color: #fff;
      border-color: var(--danger);
    }
    @keyframes otp-in {
      from {
        opacity: 0;
        transform: translateY(-4px);
      }
    }
  `,
})
export class OtpSetting {
  private readonly account = inject(AccountService);
  protected readonly enabled = signal<boolean | null>(null);
  protected readonly asking = signal(false);
  protected readonly password = signal('');
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly done = signal('');

  constructor() {
    this.account
      .security()
      .subscribe({
        next: (s) => this.enabled.set(s.otpEnabled),
        error: () => this.enabled.set(true),
      });
  }

  protected ask() {
    this.asking.set(true);
    this.done.set('');
    this.error.set('');
    this.password.set('');
  }

  protected cancel() {
    this.asking.set(false);
    this.password.set('');
  }

  protected save() {
    const next = !this.enabled();
    this.saving.set(true);
    this.error.set('');
    this.account.setOtp(next, this.password()).subscribe({
      next: (s) => {
        this.saving.set(false);
        this.enabled.set(s.otpEnabled);
        this.asking.set(false);
        this.password.set('');
        this.done.set(
          s.otpEnabled
            ? 'Code réactivé : il sera demandé à votre prochaine connexion.'
            : 'Code désactivé : votre mot de passe suffira à la prochaine connexion. Un e-mail vous le confirme.',
        );
      },
      error: (e) => {
        this.saving.set(false);
        this.error.set(errorMessage(e, "Le réglage n'a pas pu être enregistré."));
      },
    });
  }
}
