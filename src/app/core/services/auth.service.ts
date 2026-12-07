import { Injectable, computed, signal } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { User } from '../models';
import { mockResponse, readStore, writeStore } from './mock-api';

const STORAGE_KEY = 'ralsn.session';

// Comptes de démonstration. Avec le backend, la connexion passera par l'API.
const DEMO_USERS: User[] = [
  { id: 'u1', firstName: 'Aminata', lastName: 'Diallo', email: 'membre@ralsn.org', role: 'membre', memberId: 'm1' },
  { id: 'u2', firstName: 'Secrétariat', lastName: 'général', email: 'admin@ralsn.org', role: 'bureau' },
];

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly current = signal<User | null>(readStore<User | null>(STORAGE_KEY, null));

  readonly user = this.current.asReadonly();
  readonly isLoggedIn = computed(() => this.current() !== null);
  readonly isAdmin = computed(() => {
    const role = this.current()?.role;
    return !!role && role !== 'membre';
  });

  login(email: string, password: string): Observable<User> {
    const user = DEMO_USERS.find((u) => u.email === email.trim().toLowerCase());
    if (!user || password.length < 4) {
      return throwError(() => new Error('E-mail ou mot de passe incorrect.'));
    }
    this.current.set(user);
    writeStore(STORAGE_KEY, user);
    return mockResponse(user, 300);
  }

  /**
   * Connexion avec Google. Démo : ouvre la session du compte membre.
   * Avec le backend, rediriger vers l'API (ex. /api/auth/google) qui gère
   * OAuth puis ne connecte que les membres validés.
   */
  loginWithGoogle(): Observable<User> {
    const user = DEMO_USERS[0];
    this.current.set(user);
    writeStore(STORAGE_KEY, user);
    return mockResponse(user, 600);
  }

  logout(): void {
    this.current.set(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  requestPasswordReset(email: string): Observable<{ sent: boolean }> {
    return mockResponse({ sent: email.includes('@') }, 400);
  }

  setPassword(token: string, password: string): Observable<{ ok: boolean }> {
    return mockResponse({ ok: token.length > 0 && password.length >= 8 }, 400);
  }
}
