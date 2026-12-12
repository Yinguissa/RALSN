import { environment } from '../../../environments/environment';

// Adresse de l'API et petits outils partagés par les services.

export const API = environment.apiUrl;

/** Adresse complète d'une route de l'API : api('/members') → http://localhost:8080/api/members en dev, /api/members en prod. */
export function api(path: string): string {
  return API + path;
}

/** Adresse d'un fichier renvoyé par l'API (/media/..., /api/...) : en dev, il faut viser le serveur de l'API. */
export function mediaUrl(path: string | undefined | null): string | undefined {
  if (!path) return undefined;
  if (/^(https?:|data:|blob:)/.test(path) || path.startsWith('/images/')) return path;
  return API.replace(/\/api$/, '') + path;
}

/** Message lisible d'une erreur HTTP : l'API renvoie toujours { message }. */
export function errorMessage(err: unknown, fallback = 'Une erreur est survenue. Réessayez dans un instant.'): string {
  const e = err as { error?: { message?: string }; status?: number; message?: string };
  if (e?.error?.message) return e.error.message;
  if (e?.status === 0) return 'Serveur injoignable. Vérifiez votre connexion.';
  return e?.message && !e.message.startsWith('Http failure') ? e.message : fallback;
}
