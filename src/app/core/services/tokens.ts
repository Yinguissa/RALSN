// Jetons de session : un jeton d'accès court (1 h) et un jeton de rafraîchissement (30 jours, révocable côté serveur).

const KEY = 'ralsn.tokens';

export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

export function readTokens(): Tokens | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Tokens) : null;
  } catch {
    return null;
  }
}

export function writeTokens(tokens: Tokens | null): void {
  try {
    if (tokens) localStorage.setItem(KEY, JSON.stringify(tokens));
    else localStorage.removeItem(KEY);
  } catch {
    // Stockage indisponible : la session ne survivra pas au rechargement.
  }
}
