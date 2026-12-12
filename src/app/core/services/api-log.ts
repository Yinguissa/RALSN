import { computed, signal } from '@angular/core';
import { ApiCall, HttpMethod } from '../models';

// Journal des appels à l'API, affiché dans Back-office > Audit.
//
// Aujourd'hui, chaque mockResponse() y écrit son appel simulé.
// Une fois le backend branché, l'intercepteur apiLogInterceptor y écrit les vrais appels HttpClient :
// l'écran d'audit n'a rien à changer.

const MAX_ENTRIES = 300;
let counter = 0;

const SESSION_KEY = 'ralsn.api-calls';

/** Appels de la session en cours, gardés le temps de l'onglet pour survivre à un rechargement. */
function sessionCalls(): ApiCall[] {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? '[]') as ApiCall[];
  } catch {
    return [];
  }
}

const calls = signal<ApiCall[]>(sessionCalls());
const serverCalls = signal<ApiCall[]>([]);

/** Lecture seule pour les écrans : appels de ce navigateur, puis ceux enregistrés par le serveur. */
export const apiCalls = computed(() => {
  const live = calls();
  const seen = new Set(live.map((c) => c.at.slice(0, 19) + c.path));
  return [...live, ...serverCalls().filter((c) => !seen.has(c.at.slice(0, 19) + c.path))].sort((a, b) => b.at.localeCompare(a.at));
});

/** Appels enregistrés par le serveur (GET /api/admin/api-calls). */
export function setServerCalls(list: ApiCall[]) {
  serverCalls.set(list);
}

/** Nom de la personne connectée, lu dans la session de démonstration. */
export function currentActor(): string {
  try {
    const raw = localStorage.getItem('ralsn.session');
    return raw ? (JSON.parse(raw) as { email: string }).email : 'visiteur';
  } catch {
    return 'visiteur';
  }
}

export function logApiCall(endpoint: string, status: number, durationMs: number): void {
  const [method, path] = splitEndpoint(endpoint);
  const call: ApiCall = {
    id: `live-${Date.now()}-${++counter}`,
    at: new Date().toISOString(),
    method,
    path,
    status,
    durationMs: Math.round(durationMs),
    actor: currentActor(),
  };
  calls.update((list) => [call, ...list].slice(0, MAX_ENTRIES));
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(calls().filter((c) => c.id.startsWith('live-'))));
  } catch {
    // Stockage indisponible : le journal reste en mémoire.
  }
}

function splitEndpoint(endpoint: string): [HttpMethod, string] {
  const [method, path] = endpoint.split(' ');
  return path ? [method as HttpMethod, path] : ['GET', method];
}
