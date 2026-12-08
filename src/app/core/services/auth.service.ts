import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { User } from '../models';
import { AuditService } from './audit.service';
import { mockError, mockResponse, readStore, writeStore } from './mock-api';

const STORAGE_KEY = 'ralsn.session';

// Comptes de démonstration. Avec le backend, la connexion passera par l'API.
const DEMO_USERS: User[] = [
  { id: 'u1', firstName: 'Aminata', lastName: 'Diallo', email: 'membre@ralsn.org', role: 'membre', memberId: 'm1' },
  { id: 'u2', firstName: 'Secrétariat', lastName: 'général', email: 'admin@ralsn.org', role: 'bureau' },
  { id: 'u3', firstName: 'Commissaire', lastName: 'aux comptes', email: 'auditeur@ralsn.org', role: 'auditeur' },
];

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly audit = inject(AuditService);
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
      this.audit.record('connexion', 'Échec de connexion', email.trim() || 'E-mail vide', 'refus', {
        Motif: user ? 'Mot de passe trop court' : 'Compte inconnu',
      });
      return mockError('E-mail ou mot de passe incorrect.', 401, 'POST /api/auth/login');
    }
    this.current.set(user);
    writeStore(STORAGE_KEY, user);
    this.audit.record('connexion', 'Connexion', 'Session', 'ok', { Méthode: 'E-mail et mot de passe' });
    return mockResponse(user, 300, 'POST /api/auth/login');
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
    this.audit.record('connexion', 'Connexion', 'Session', 'ok', { Méthode: 'Google' });
    return mockResponse(user, 600, 'POST /api/auth/google');
  }

  logout(): void {
    this.audit.record('connexion', 'Déconnexion', 'Session');
    this.current.set(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  requestPasswordReset(email: string): Observable<{ sent: boolean }> {
    return mockResponse({ sent: email.includes('@') }, 400, 'POST /api/auth/forgot-password');
  }

  setPassword(token: string, password: string): Observable<{ ok: boolean }> {
    return mockResponse({ ok: token.length > 0 && password.length >= 8 }, 400, 'POST /api/auth/password');
  }
}
