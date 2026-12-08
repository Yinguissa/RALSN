import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { tap } from 'rxjs';
import { logApiCall } from '../services/api-log';

// Note chaque appel HttpClient vers /api dans le journal d'audit.
// Inactif tant que les services utilisent mockResponse ; prend le relais dès que le backend est branché.
export const apiLogInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.includes('/api/')) return next(req);

  const start = performance.now();
  const endpoint = `${req.method} ${new URL(req.url, location.origin).pathname}`;
  return next(req).pipe(
    tap({
      next: (event) => {
        if (event instanceof HttpResponse) logApiCall(endpoint, event.status, performance.now() - start);
      },
      error: (err: unknown) => {
        logApiCall(endpoint, err instanceof HttpErrorResponse ? err.status : 0, performance.now() - start);
      },
    }),
  );
};
