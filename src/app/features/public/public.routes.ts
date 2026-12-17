import { Routes } from '@angular/router';
import { PublicLayout } from '../../layouts/public-layout/public-layout';

const T = (page: string) => `${page} | RALSN`;

export const PUBLIC_ROUTES: Routes = [
  {
    path: '',
    component: PublicLayout,
    children: [
      { path: '', title: 'RALSN, Réseau Africain des Leaders de la Santé Numérique', loadComponent: () => import('./pages/home/home').then((m) => m.HomePage) },
      { path: 'le-reseau', title: T('Le réseau'), loadComponent: () => import('./pages/network/network').then((m) => m.NetworkPage) },
      { path: 'commissions', title: T('Commissions'), loadComponent: () => import('./pages/commissions/commissions').then((m) => m.CommissionsPage) },
      { path: 'commissions/:slug', title: T('Commission'), loadComponent: () => import('./pages/commission-detail/commission-detail').then((m) => m.CommissionDetailPage) },
      // Anciennes adresses des pôles, conservées pour les liens déjà partagés.
      { path: 'poles', redirectTo: 'commissions', pathMatch: 'full' },
      { path: 'poles/:slug', redirectTo: 'commissions/:slug' },
      { path: 'evenements', title: T('Événements'), loadComponent: () => import('./pages/events/events').then((m) => m.EventsPage) },
      { path: 'evenements/:slug', title: T('Événement'), loadComponent: () => import('./pages/event-detail/event-detail').then((m) => m.EventDetailPage) },
      { path: 'actualites', title: T('Actualités'), loadComponent: () => import('./pages/news/news').then((m) => m.NewsPage) },
      { path: 'actualites/:slug', title: T('Actualité'), loadComponent: () => import('./pages/news-detail/news-detail').then((m) => m.NewsDetailPage) },
      { path: 'galerie', title: T('Galerie'), loadComponent: () => import('./pages/gallery/gallery').then((m) => m.GalleryPage) },
      { path: 'galerie/:slug', title: T('Album'), loadComponent: () => import('./pages/album/album').then((m) => m.AlbumPage) },
      { path: 'ressources', title: T('Ressources'), loadComponent: () => import('./pages/resources/resources').then((m) => m.ResourcesPage) },
      { path: 'partenaires', title: T('Partenaires'), loadComponent: () => import('./pages/partners/partners').then((m) => m.PartnersPage) },
      { path: 'adhesion', title: T('Adhésion'), loadComponent: () => import('./pages/adhesion/adhesion').then((m) => m.AdhesionPage) },
      { path: 'adhesion/suivi', title: T('Suivi de demande'), loadComponent: () => import('./pages/tracking/tracking').then((m) => m.TrackingPage) },
      { path: 'j-y-serai', title: T("J'y serai"), loadComponent: () => import('./pages/jy-serai/jy-serai').then((m) => m.JySeraiPage) },
      { path: 'verifier/:code', title: T('Vérification de carte'), loadComponent: () => import('./pages/verify/verify').then((m) => m.VerifyPage) },
      { path: 'contact', title: T('Contact'), loadComponent: () => import('./pages/contact/contact').then((m) => m.ContactPage) },
      { path: 'mentions-legales', title: T('Mentions légales'), loadComponent: () => import('./pages/legal/legal').then((m) => m.LegalPage) },
      { path: '**', title: T('Page introuvable'), loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFoundPage) },
    ],
  },
];
