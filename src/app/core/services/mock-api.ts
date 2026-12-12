import { Observable, defer, delay, mergeMap, of, throwError, timer } from 'rxjs';

// Réponse locale (sans serveur). Les services passent désormais par l'API ;
// seul l'assistant du site, qui répond à partir de sa base de connaissances, l'utilise encore.
export function mockResponse<T>(data: T, ms = 120, endpoint = 'GET /api'): Observable<T> {
  return defer(() => {
    const start = performance.now();
    void start;
    void endpoint; // réponse locale : rien à noter dans le journal des appels API
    return of(structuredClone(data)).pipe(delay(ms));
  });
}

// Simule une réponse en erreur (identifiants faux, ressource introuvable...).
export function mockError(message: string, status: number, endpoint: string, ms = 200): Observable<never> {
  return timer(ms).pipe(
    mergeMap(() => {
      void endpoint;
      void status;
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
