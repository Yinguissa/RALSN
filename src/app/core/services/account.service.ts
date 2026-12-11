import { Injectable, signal } from '@angular/core';
import { TrustedDevice } from '../models';
import { mockError, mockResponse } from './mock-api';

// Sécurité du compte : mot de passe et appareils de confiance.
// Avec le backend : PUT /api/me/password, GET/DELETE /api/me/devices.
@Injectable({ providedIn: 'root' })
export class AccountService {
  private readonly store = signal<TrustedDevice[]>([
    { id: 'd1', label: 'Mac · Chrome', kind: 'laptop', lastSeen: new Date().toISOString(), validUntil: plusDays(30), current: true },
    { id: 'd2', label: 'iPhone · Safari', kind: 'mobile', lastSeen: '2026-12-01T08:10:00', validUntil: '2026-12-31T08:10:00' },
    { id: 'd3', label: 'Windows · Edge', kind: 'laptop', lastSeen: '2026-11-24T17:42:00', validUntil: '2026-12-24T17:42:00' },
  ]);
  readonly devices = this.store.asReadonly();
  readonly lastPasswordChange = signal('2026-11-20T10:00:00');

  forget(id: string) {
    this.store.update((list) => list.filter((d) => d.id !== id));
    return mockResponse({ ok: true }, 250, 'DELETE /api/me/devices/:id');
  }

  forgetAll() {
    this.store.update((list) => list.filter((d) => d.current));
    return mockResponse({ ok: true }, 250, 'DELETE /api/me/devices');
  }

  changePassword(current: string, next: string) {
    if (current.length < 4) return mockError('Le mot de passe actuel est incorrect.', 400, 'PUT /api/me/password');
    // Changer de mot de passe oublie tous les appareils de confiance.
    this.store.update((list) => list.filter((d) => d.current));
    this.lastPasswordChange.set(new Date().toISOString());
    return mockResponse({ ok: next.length >= 10 }, 500, 'PUT /api/me/password');
  }
}

function plusDays(days: number) {
  return new Date(Date.now() + days * 86_400_000).toISOString();
}
