import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService, CodeRequired } from '../../../../core/services/auth.service';
import { User } from '../../../../core/models';
import { errorMessage } from '../../../../core/services/api';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  /** Page demandée avant la redirection vers la connexion. */
  readonly retour = input<string>();

  /** Raccourcis vers les comptes de démonstration : seulement en développement. */
  protected readonly demo = !environment.production;
  protected readonly error = signal('');
  protected readonly loading = signal(false);
  protected readonly showPassword = signal(false);
  /** Étape du code (administrateurs sur un nouvel appareil). */
  protected readonly codeStep = signal<CodeRequired | null>(null);
  protected readonly code = signal('');
  protected readonly trust = signal(true);
  protected readonly resent = signal(false);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { email, password } = this.form.getRawValue();
    this.loading.set(true);
    this.error.set('');
    this.auth.login(email, password).subscribe({
      next: (r) => {
        this.loading.set(false);
        if ('code' in r) {
          this.code.set('');
          this.codeStep.set(r.code);
        } else {
          this.go(r.user);
        }
      },
      error: (e: unknown) => {
        this.loading.set(false);
        this.error.set(errorMessage(e));
      },
    });
  }

  verify() {
    const step = this.codeStep();
    const code = this.code().replace(/\D/g, '');
    if (!step || code.length !== 6) {
      this.error.set('Saisissez les 6 chiffres reçus par e-mail.');
      return;
    }
    this.loading.set(true);
    this.error.set('');
    this.auth.verifyCode(step.challenge, code, this.trust()).subscribe({
      next: (user) => {
        this.loading.set(false);
        this.go(user);
      },
      error: (e: unknown) => {
        this.loading.set(false);
        this.error.set(errorMessage(e));
      },
    });
  }

  /** Nouveau code : on refait l'étape 1 avec les mêmes identifiants. */
  resend() {
    this.resent.set(true);
    this.submit();
    setTimeout(() => this.resent.set(false), 30_000);
  }

  back() {
    this.codeStep.set(null);
    this.error.set('');
  }

  onCode(value: string) {
    this.code.set(value.replace(/\D/g, '').slice(0, 6));
    if (this.code().length === 6 && !this.loading()) this.verify();
  }

  private go(user: User) {
    const fallback = user.role === 'membre' ? '/espace-membre' : '/admin';
    this.router.navigateByUrl(this.retour() || fallback);
  }

  google() {
    this.loading.set(true);
    this.error.set('');
    this.auth.loginWithGoogle().subscribe({
      next: (user) => {
        this.loading.set(false);
        const fallback = user.role === 'membre' ? '/espace-membre' : '/admin';
        this.router.navigateByUrl(this.retour() || fallback);
      },
      error: (e: unknown) => {
        this.loading.set(false);
        this.error.set(errorMessage(e));
      },
    });
  }

  fill(email: string) {
    this.form.setValue({ email, password: 'Ralsn2026!' });
  }
}
