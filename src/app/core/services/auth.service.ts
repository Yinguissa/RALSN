import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, map, tap, throwError } from 'rxjs';
import { User } from '../models';
import { api } from './api';
import { readStore, writeStore } from './mock-api';
import { readTokens, writeTokens } from './tokens';

const STORAGE_KEY = 'ralsn.session';

interface Session {
  user: User;
  accessToken: string;
  refreshToken: string;
}

// Connexion à l'espace membre et au back-office.
// L'API renvoie la personne et deux jetons ; la personne est gardée dans « ralsn.session » pour l'affichage,
// les jetons dans « ralsn.tokens » (voir l'intercepteur authInterceptor).
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly current = signal<User | null>(readTokens() ? readStore<User | null>(STORAGE_KEY, null) : null);

  readonly user = this.current.asReadonly();
  readonly isLoggedIn = computed(() => this.current() !== null);
  readonly isAdmin = computed(() => {
    const role = this.current()?.role;
    return !!role && role !== 'membre';
  });

  constructor() {
    // Session expirée côté serveur (rafraîchissement refusé) : on vide l'état local.
    window.addEventListener('ralsn:logout', () => this.current.set(null));
    // Met à jour le rôle et le nom au démarrage (un rôle a pu changer depuis la dernière visite).
    if (this.current()) {
      this.http.get<User>(api('/auth/me')).subscribe({ next: (u) => this.setUser(u), error: () => undefined });
    }
  }

  login(email: string, password: string): Observable<User> {
    return this.http.post<Session>(api('/auth/login'), { email: email.trim(), password }).pipe(
      tap((s) => {
        writeTokens({ accessToken: s.accessToken, refreshToken: s.refreshToken });
        this.setUser(s.user);
      }),
      map((s) => s.user),
    );
  }

  /** Connexion Google : prévue côté API, pas encore activée (il faut créer l'identifiant OAuth du réseau). */
  loginWithGoogle(): Observable<User> {
    return throwError(() => new Error('La connexion avec Google sera bientôt disponible. Utilisez votre e-mail.'));
  }

  logout(): void {
    const tokens = readTokens();
    if (tokens) this.http.post(api('/auth/logout'), { refreshToken: tokens.refreshToken }).subscribe({ error: () => undefined });
    writeTokens(null);
    this.current.set(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  requestPasswordReset(email: string): Observable<{ sent: boolean }> {
    return this.http.post<{ sent: boolean }>(api('/auth/forgot-password'), { email: email.trim() });
  }

  setPassword(token: string, password: string): Observable<{ ok: boolean }> {
    return this.http.post<{ ok: boolean }>(api('/auth/password'), { token, password });
  }

  private setUser(user: User) {
    this.current.set(user);
    writeStore(STORAGE_KEY, user);
  }
}
