import { Routes } from '@angular/router';
import { adminGuard, memberGuard } from './core/guards/auth.guards';
import { AUTH_ROUTES } from './features/auth/auth.routes';

// Trois espaces chargés à la demande : site public, espace membre, back-office.
// Les pages de connexion sont déclarées à part (voir features/auth).
export const routes: Routes = [
  {
    path: 'espace-membre',
    canActivate: [memberGuard],
    loadChildren: () => import('./features/member/member.routes').then((m) => m.MEMBER_ROUTES),
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadChildren: () => import('./features/admin/admin.routes').then((m) => m.ADMIN_ROUTES),
  },
  ...AUTH_ROUTES,
  {
    path: '',
    loadChildren: () => import('./features/public/public.routes').then((m) => m.PUBLIC_ROUTES),
  },
];
