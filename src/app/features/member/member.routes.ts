import { Routes } from '@angular/router';
import { MemberLayout } from '../../layouts/member-layout/member-layout';

const T = (page: string) => `${page} | Espace membre`;

export const MEMBER_ROUTES: Routes = [
  {
    path: '',
    component: MemberLayout,
    children: [
      { path: '', title: T('Tableau de bord'), loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.MemberDashboardPage) },
      { path: 'annuaire', title: T('Annuaire des membres'), loadComponent: () => import('./pages/directory/directory').then((m) => m.DirectoryPage) },
      { path: 'commissions', title: T('Mes commissions'), loadComponent: () => import('./pages/my-commissions/my-commissions').then((m) => m.MyCommissionsPage) },
      { path: 'commissions/:slug', title: T('Espace de commission'), loadComponent: () => import('./pages/commission-space/commission-space').then((m) => m.CommissionSpacePage) },
      { path: 'poles', redirectTo: 'commissions', pathMatch: 'full' },
      { path: 'documents', title: T('Documents réservés'), loadComponent: () => import('./pages/documents/documents').then((m) => m.DocumentsPage) },
      { path: 'evenements', title: T('Mes événements'), loadComponent: () => import('./pages/my-events/my-events').then((m) => m.MyEventsPage) },
      { path: 'cotisation', title: T('Cotisation'), loadComponent: () => import('./pages/contribution/contribution').then((m) => m.ContributionPage) },
      { path: 'support', title: T('Support'), loadComponent: () => import('./pages/support/support').then((m) => m.MemberSupportPage) },
      { path: 'notifications', title: T('Notifications'), loadComponent: () => import('./pages/notifications/notifications').then((m) => m.NotificationsPage) },
      { path: 'carte', title: T('Ma carte de membre'), loadComponent: () => import('./pages/card/card').then((m) => m.MemberCardPage) },
      { path: 'profil', title: T('Mon profil'), loadComponent: () => import('./pages/profile/profile').then((m) => m.ProfilePage) },
    ],
  },
];
