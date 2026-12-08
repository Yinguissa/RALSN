import { Observable, defer, delay, mergeMap, of, tap, throwError, timer } from 'rxjs';
import { logApiCall } from './api-log';

// Simule une réponse du serveur.
// Pour brancher le vrai backend, remplacer l'appel à mockResponse
// par HttpClient dans chaque service (voir README, section Backend).
// Le paramètre endpoint indique la route attendue côté API, par exemple « GET /api/members ».
// Chaque appel est noté dans le journal d'audit (Back-office > Audit > Appels API).
export function mockResponse<T>(data: T, ms = 120, endpoint = 'GET /api'): Observable<T> {
  return defer(() => {
    const start = performance.now();
    return of(structuredClone(data)).pipe(
      delay(ms),
      tap(() => logApiCall(endpoint, 200, performance.now() - start)),
    );
  });
}

// Simule une réponse en erreur (identifiants faux, ressource introuvable...).
export function mockError(message: string, status: number, endpoint: string, ms = 200): Observable<never> {
  return timer(ms).pipe(
    mergeMap(() => {
      logApiCall(endpoint, status, ms);
      return throwError(() => new Error(message));
    }),
  );
}

// Petit stockage local pour garder l'état de la démonstration entre deux rechargements.
export function readStore<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeStore<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Stockage indisponible (navigation privée) : on ignore.
  }
}
