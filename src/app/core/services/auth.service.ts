import { aBackOffice } from '../models/access';
import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, map, throwError } from 'rxjs';
import { User } from '../models';
import { api } from './api';
import { readStore, writeStore } from './mock-api';
import { readTokens, writeTokens } from './tokens';

const STORAGE_KEY = 'ralsn.session';
/** Appareil de confiance : la session y reste ouverte 30 jours. Le code reste demandé à chaque connexion. */
const DEVICE_KEY = 'ralsn.device';

interface Session {
  user: User;
  accessToken: string;
  refreshToken: string;
  deviceToken?: string;
}

/** Réponse de l'API quand un administrateur se connecte depuis un appareil inconnu. */
export interface CodeRequired {
  otpRequired: true;
  challenge: string;
  sentTo: string;
  expiresIn: number;
}

export type LoginResult = { user: User } | { code: CodeRequired };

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
    return aBackOffice(this.current()?.role);
  });

  constructor() {
    // Session expirée côté serveur (rafraîchissement refusé) : on vide l'état local.
    window.addEventListener('ralsn:logout', () => this.current.set(null));
    // Met à jour le rôle et le nom au démarrage (un rôle a pu changer depuis la dernière visite).
    if (this.current()) {
      this.http.get<User>(api('/auth/me')).subscribe({ next: (u) => this.setUser(u), error: () => undefined });
    }
  }

  /** Étape 1 : e-mail et mot de passe. Pour un administrateur sur un nouvel appareil, l'API demande ensuite un code. */
  login(email: string, password: string): Observable<LoginResult> {
    const deviceToken = localStorage.getItem(DEVICE_KEY) ?? undefined;
    return this.http.post<Session | CodeRequired>(api('/auth/login'), { email: email.trim(), password, deviceToken }).pipe(
      map((r) => ('otpRequired' in r ? { code: r } : { user: this.open(r) })),
    );
  }

  /** Étape 2 (administrateurs) : le code à 6 chiffres reçu par e-mail. */
  verifyCode(challenge: string, code: string, trustDevice: boolean): Observable<User> {
    return this.http.post<Session>(api('/auth/otp'), { challenge, code, trustDevice }).pipe(map((s) => this.open(s)));
  }

  private open(s: Session): User {
    writeTokens({ accessToken: s.accessToken, refreshToken: s.refreshToken });
    if (s.deviceToken) localStorage.setItem(DEVICE_KEY, s.deviceToken);
    this.setUser(s.user);
    return s.user;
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
