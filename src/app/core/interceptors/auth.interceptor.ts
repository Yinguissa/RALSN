import { HttpErrorResponse, HttpInterceptorFn, HttpRequest, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, filter, finalize, map, shareReplay, switchMap, throwError } from 'rxjs';
import { API } from '../services/api';
import { readTokens, writeTokens } from '../services/tokens';

// Ajoute le jeton d'accès aux appels de l'API.
// Quand il a expiré (401), demande un nouveau jeton une seule fois, puis rejoue la requête.
// Si le rafraîchissement échoue, la session est fermée et la personne renvoyée vers la connexion.

let refreshing: Observable<string> | null = null;

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(API)) return next(req);
  const router = inject(Router);
  const tokens = readTokens();
  const authed = tokens ? withToken(req, tokens.accessToken) : req;

  return next(authed).pipe(
    catchError((err: unknown) => {
      const isAuthRoute = req.url.includes('/auth/login') || req.url.includes('/auth/refresh');
      if (!(err instanceof HttpErrorResponse) || err.status !== 401 || !tokens || isAuthRoute) {
        return throwError(() => err);
      }
      // Appel direct (sans repasser par les intercepteurs) pour obtenir un nouveau jeton.
      refreshing ??= next(new HttpRequest('POST', `${API}/auth/refresh`, { refreshToken: readTokens()?.refreshToken ?? tokens.refreshToken }))
        .pipe(
          filter((e): e is HttpResponse<{ accessToken: string; refreshToken: string }> => e instanceof HttpResponse),
          map((res) => {
            const r = res.body!;
            writeTokens({ accessToken: r.accessToken, refreshToken: r.refreshToken });
            return r.accessToken;
          }),
          catchError((e) => {
            writeTokens(null);
            localStorage.removeItem('ralsn.session');
            window.dispatchEvent(new Event('ralsn:logout'));
            router.navigate(['/connexion'], { queryParams: { retour: router.url } });
            return throwError(() => e);
          }),
          finalize(() => (refreshing = null)),
          shareReplay(1),
        );
      return refreshing.pipe(switchMap((token) => next(withToken(req, token))));
    }),
  );
};

function withToken(req: HttpRequest<unknown>, token: string) {
  return req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
}
