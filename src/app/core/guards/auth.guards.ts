import { inject } from '@angular/core';
import { CanActivateChildFn, CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

// Accès réservé aux membres connectés.
export const memberGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  if (auth.isLoggedIn()) {
    return true;
  }
  return inject(Router).createUrlTree(['/connexion'], { queryParams: { retour: state.url } });
};

// Accès réservé au bureau (tous les rôles sauf membre).
export const adminGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  if (auth.isAdmin()) {
    return true;
  }
  return inject(Router).createUrlTree(['/connexion'], { queryParams: { retour: state.url } });
};

// L'auditeur ne consulte que le tableau de bord et l'audit, en lecture seule.
export const auditorScopeGuard: CanActivateChildFn = (route) => {
  const auth = inject(AuthService);
  const path = route.routeConfig?.path ?? '';
  if (auth.user()?.role !== 'auditeur' || path === '' || path === 'audit' || path === 'mon-compte') {
    return true;
  }
  return inject(Router).createUrlTree(['/admin/audit']);
};
