import { Routes } from '@angular/router';
import { roleScopeGuard } from '../../core/guards/auth.guards';
import { AdminLayout } from '../../layouts/admin-layout/admin-layout';

const T = (page: string) => `${page} | Back-office`;

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    component: AdminLayout,
    canActivateChild: [roleScopeGuard],
    children: [
      { path: '', title: T('Tableau de bord'), loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.AdminDashboardPage) },
      { path: 'demandes', title: T("Demandes d'adhésion"), loadComponent: () => import('./pages/requests/requests').then((m) => m.RequestsPage) },
      { path: 'membres', title: T('Membres'), loadComponent: () => import('./pages/members/members').then((m) => m.MembersPage) },
      { path: 'cotisations', title: T('Cotisations'), loadComponent: () => import('./pages/contributions/contributions').then((m) => m.ContributionsPage) },
      { path: 'evenements', title: T('Événements'), loadComponent: () => import('./pages/events/events').then((m) => m.AdminEventsPage) },
      { path: 'contenus', title: T('Contenus du site'), loadComponent: () => import('./pages/contents/contents').then((m) => m.ContentsPage) },
      { path: 'partenaires', title: T('Partenaires'), loadComponent: () => import('./pages/partners/partners').then((m) => m.AdminPartnersPage) },
      { path: 'apparence', title: T('Apparence du site'), loadComponent: () => import('./pages/appearance/appearance').then((m) => m.AppearancePage) },
      { path: 'audit', title: T('Audit'), loadComponent: () => import('./pages/audit/audit').then((m) => m.AuditPage) },
      { path: 'salon', title: T('Salon du bureau'), loadComponent: () => import('./pages/salon/salon').then((m) => m.SalonPage) },
      { path: 'support', title: T('Support'), loadComponent: () => import('./pages/support/support').then((m) => m.AdminSupportPage) },
      { path: 'mon-compte', title: T('Mon compte'), loadComponent: () => import('./pages/account/account').then((m) => m.AdminAccountPage) },
      { path: 'roles', title: T('Rôles et accès'), loadComponent: () => import('./pages/roles/roles').then((m) => m.RolesPage) },
    ],
  },
];
