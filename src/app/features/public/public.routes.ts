import { Routes } from '@angular/router';
import { PublicLayout } from '../../layouts/public-layout/public-layout';

const T = (page: string) => `${page} | RALSN`;

export const PUBLIC_ROUTES: Routes = [
  {
    path: '',
    component: PublicLayout,
    children: [
      { path: '', title: 'RALSN, Réseau Africain des Leaders de Santé Numérique', loadComponent: () => import('./pages/home/home').then((m) => m.HomePage) },
      { path: 'le-reseau', title: T('Le réseau'), loadComponent: () => import('./pages/network/network').then((m) => m.NetworkPage) },
      { path: 'poles', title: T('Pôles'), loadComponent: () => import('./pages/poles/poles').then((m) => m.PolesPage) },
      { path: 'poles/:slug', title: T('Pôle'), loadComponent: () => import('./pages/pole-detail/pole-detail').then((m) => m.PoleDetailPage) },
      { path: 'evenements', title: T('Événements'), loadComponent: () => import('./pages/events/events').then((m) => m.EventsPage) },
      { path: 'evenements/:slug', title: T('Événement'), loadComponent: () => import('./pages/event-detail/event-detail').then((m) => m.EventDetailPage) },
      { path: 'actualites', title: T('Actualités'), loadComponent: () => import('./pages/news/news').then((m) => m.NewsPage) },
      { path: 'actualites/:slug', title: T('Actualité'), loadComponent: () => import('./pages/news-detail/news-detail').then((m) => m.NewsDetailPage) },
      { path: 'ressources', title: T('Ressources'), loadComponent: () => import('./pages/resources/resources').then((m) => m.ResourcesPage) },
      { path: 'partenaires', title: T('Partenaires'), loadComponent: () => import('./pages/partners/partners').then((m) => m.PartnersPage) },
      { path: 'adhesion', title: T('Adhésion'), loadComponent: () => import('./pages/adhesion/adhesion').then((m) => m.AdhesionPage) },
      { path: 'adhesion/suivi', title: T('Suivi de demande'), loadComponent: () => import('./pages/tracking/tracking').then((m) => m.TrackingPage) },
      { path: 'j-y-serai', title: T("J'y serai"), loadComponent: () => import('./pages/jy-serai/jy-serai').then((m) => m.JySeraiPage) },
      { path: 'contact', title: T('Contact'), loadComponent: () => import('./pages/contact/contact').then((m) => m.ContactPage) },
      { path: 'mentions-legales', title: T('Mentions légales'), loadComponent: () => import('./pages/legal/legal').then((m) => m.LegalPage) },
      { path: '**', title: T('Page introuvable'), loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFoundPage) },
    ],
  },
];
