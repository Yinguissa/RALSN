import { Routes } from '@angular/router';
import { MemberLayout } from '../../layouts/member-layout/member-layout';

const T = (page: string) => `${page} | Espace membre`;

export const MEMBER_ROUTES: Routes = [
  {
    path: '',
    component: MemberLayout,
    children: [
      { path: '', title: T('Tableau de bord'), loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.MemberDashboardPage) },
      { path: 'annuaire', title: T('Annuaire'), loadComponent: () => import('./pages/directory/directory').then((m) => m.DirectoryPage) },
      { path: 'poles', title: T('Mes commissions'), loadComponent: () => import('./pages/my-poles/my-poles').then((m) => m.MyPolesPage) },
      { path: 'documents', title: T('Documents'), loadComponent: () => import('./pages/documents/documents').then((m) => m.DocumentsPage) },
      { path: 'evenements', title: T('Mes événements'), loadComponent: () => import('./pages/my-events/my-events').then((m) => m.MyEventsPage) },
      { path: 'cotisation', title: T('Cotisation'), loadComponent: () => import('./pages/contribution/contribution').then((m) => m.ContributionPage) },
      { path: 'notifications', title: T('Notifications'), loadComponent: () => import('./pages/notifications/notifications').then((m) => m.NotificationsPage) },
      { path: 'profil', title: T('Mon profil'), loadComponent: () => import('./pages/profile/profile').then((m) => m.ProfilePage) },
    ],
  },
];
