import { Observable, delay, of } from 'rxjs';

// Simule une réponse du serveur.
// Pour brancher le vrai backend, remplacer l'appel à mockResponse
// par HttpClient dans chaque service (voir README, section Backend).
export function mockResponse<T>(data: T, ms = 120): Observable<T> {
  return of(structuredClone(data)).pipe(delay(ms));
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
