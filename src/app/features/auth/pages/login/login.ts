import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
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
