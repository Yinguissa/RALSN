import { signal } from '@angular/core';
import { ApiCall, HttpMethod } from '../models';
import { API_HISTORY } from '../data/audit.data';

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

const calls = signal<ApiCall[]>([...sessionCalls(), ...API_HISTORY]);

/** Lecture seule pour les écrans. */
export const apiCalls = calls.asReadonly();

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
