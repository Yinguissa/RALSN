import { inject } from '@angular/core';
import { CanActivateChildFn, CanActivateFn, Router } from '@angular/router';
import { accueil, peutVoir } from '../models/access';
import { AuthService } from '../services/auth.service';

// Accès réservé aux membres connectés.
export const memberGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  if (auth.isLoggedIn()) {
    return true;
  }
  return inject(Router).createUrlTree(['/connexion'], { queryParams: { retour: state.url } });
};

// Back-office : réservé aux rôles qui en ont un. Un membre ou un responsable de
// commission connecté est renvoyé vers son espace.
export const adminGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  if (auth.isAdmin()) {
    return true;
  }
  if (auth.isLoggedIn()) {
    return inject(Router).createUrlTree([accueil(auth.user()?.role)]);
  }
  return inject(Router).createUrlTree(['/connexion'], { queryParams: { retour: state.url } });
};

// Chaque rôle ne voit que ses pages (voir core/models/access.ts).
export const roleScopeGuard: CanActivateChildFn = (route) => {
  const auth = inject(AuthService);
  const role = auth.user()?.role;
  if (peutVoir(role, route.routeConfig?.path ?? '')) {
    return true;
  }
  return inject(Router).createUrlTree([accueil(role)]);
};
