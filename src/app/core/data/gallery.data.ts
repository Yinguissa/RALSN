import { GalleryAlbum, GalleryPhoto } from '../models';

// Albums de la galerie (du plus récent au plus ancien).
// Photos : déposer les fichiers dans public/images/galerie/<slug>/01.jpg, 02.jpg, ...
// Tant qu'un fichier manque, un visuel de remplacement s'affiche à sa place.

function photos(slug: string, count: number, alt: string): GalleryPhoto[] {
  return Array.from({ length: count }, (_, i) => ({
    src: `/images/galerie/${slug}/${String(i + 1).padStart(2, '0')}.jpg`,
    alt,
  }));
}

export const ALBUMS: GalleryAlbum[] = [
  {
    slug: 'session-bureau-decembre-2026',
    title: 'Session du bureau du jeudi 3 décembre 2026',
    date: '2026-12-03',
    place: 'En ligne et [VILLE]',
    summary: 'Première session du bureau après l’assemblée constitutive : feuille de route 2027 et installation des commissions.',
    photos: photos('session-bureau-decembre-2026', 8, 'Session du bureau du RALSN, décembre 2026'),
  },
  {
    slug: 'ag-constitutive-addis-2026',
    title: 'Assemblée générale constitutive',
    date: '2026-11-19',
    place: 'Addis-Abeba, Éthiopie',
    summary:
      'Adoption des statuts, élection du bureau et proposition des six commissions thématiques par les responsables de santé numérique réunis à Addis-Abeba.',
    photos: photos('ag-constitutive-addis-2026', 16, 'Assemblée générale constitutive du RALSN à Addis-Abeba'),
  },
  {
    slug: 'atelier-interoperabilite-2026',
    title: 'Atelier sur l’échange des données de santé',
    date: '2026-10-15',
    place: '[VILLE], [LIEU]',
    summary: 'Les équipes nationales ont travaillé sur l’application du guide continental d’échange des données de santé.',
    photos: photos('atelier-interoperabilite-2026', 12, 'Atelier du RALSN sur l’échange des données de santé'),
  },
  {
    slug: 'reunion-preparatoire-2026',
    title: 'Réunion préparatoire du réseau',
    date: '2026-09-24',
    place: 'En ligne',
    photos: photos('reunion-preparatoire-2026', 6, 'Réunion préparatoire du RALSN'),
  },
];
