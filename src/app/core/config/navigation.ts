import { TranslationKey } from '../i18n/fr';

/** Liens de la navigation principale du site public.
 *  Le back-office peut en masquer (Apparence > Navigation). Les libellés sont dans core/i18n. */
export const PUBLIC_NAV: { key: TranslationKey; link: string }[] = [
  { key: 'nav.network', link: '/le-reseau' },
  { key: 'nav.commissions', link: '/commissions' },
  { key: 'nav.events', link: '/evenements' },
  { key: 'nav.resources', link: '/ressources' },
  { key: 'nav.news', link: '/actualites' },
  { key: 'nav.gallery', link: '/galerie' },
  { key: 'nav.partners', link: '/partenaires' },
  { key: 'nav.contact', link: '/contact' },
];
