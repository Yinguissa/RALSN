import { HttpClient } from '@angular/common/http';
import { Injectable, effect, inject, signal, untracked } from '@angular/core';
import { catchError, tap, throwError } from 'rxjs';
import { TrustedDevice } from '../models';
import { api, errorMessage } from './api';
import { AuthService } from './auth.service';

// Sécurité du compte : mot de passe et appareils connectés (30 jours sans se reconnecter).
@Injectable({ providedIn: 'root' })
export class AccountService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly store = signal<TrustedDevice[]>([]);
  readonly devices = this.store.asReadonly();
  readonly lastPasswordChange = signal<string | null>(null);

  constructor() {
    effect(() => {
      const user = this.auth.user();
      untracked(() => (user ? this.reload() : this.store.set([])));
    });
  }

  reload() {
    this.http.get<{ lastPasswordChange: string; devices: TrustedDevice[] }>(api('/me/account')).subscribe({
      next: (a) => {
        this.store.set(a.devices);
        this.lastPasswordChange.set(a.lastPasswordChange);
      },
      error: () => undefined,
    });
  }

  forget(id: string) {
    this.store.update((list) => list.filter((d) => d.id !== id));
    return this.http.delete<{ ok: boolean }>(api(`/me/devices/${id}`));
  }

  forgetAll() {
    this.store.update((list) => list.filter((d) => d.current));
    return this.http.delete<{ ok: boolean }>(api('/me/devices'));
  }

  changePassword(current: string, next: string) {
    return this.http.put<{ ok: boolean }>(api('/me/password'), { current, next }).pipe(
      tap(() => {
        this.store.update((list) => list.filter((d) => d.current));
        this.lastPasswordChange.set(new Date().toISOString());
      }),
      catchError((e) => throwError(() => new Error(errorMessage(e)))),
    );
  }

  /** Code de connexion par e-mail : actif ou désactivé par le titulaire. */
  security() {
    return this.http.get<{ otpEnabled: boolean }>(api('/me/security'));
  }

  /** Active ou désactive le code. Le mot de passe actuel est exigé ; un e-mail prévient le titulaire. */
  setOtp(otpEnabled: boolean, password: string) {
    return this.http.put<{ otpEnabled: boolean }>(api('/me/security'), { otpEnabled, password });
  }
}
