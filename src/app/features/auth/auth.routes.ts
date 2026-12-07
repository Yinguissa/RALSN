import { Route, Routes } from '@angular/router';

// Chaque page d'authentification s'affiche dans le gabarit AuthLayout.
// Les composants sont chargés à la demande.
function authPage(path: string, title: string, page: Route['loadComponent']): Route {
  return {
    path,
    loadComponent: () => import('../../layouts/auth-layout/auth-layout').then((m) => m.AuthLayout),
    children: [{ path: '', title: `${title} | RALSN`, loadComponent: page }],
  };
}

export const AUTH_ROUTES: Routes = [
  authPage('connexion', 'Connexion', () => import('./pages/login/login').then((m) => m.LoginPage)),
  authPage('mot-de-passe-oublie', 'Mot de passe oublié', () =>
    import('./pages/forgot-password/forgot-password').then((m) => m.ForgotPasswordPage),
  ),
  authPage('premiere-connexion', 'Première connexion', () =>
    import('./pages/first-login/first-login').then((m) => m.FirstLoginPage),
  ),
];
