import { Activity, BoardSeat, NewsItem, NotificationItem, Partner, ResourceItem } from '../models';

export const KEY_FIGURES = {
  countries: 34,
  members: 41,
  subRegions: 5,
  boardSeats: 27,
};

export const NEWS: NewsItem[] = [
  {
    slug: 'ag-constitutive-addis',
    title: 'Le réseau est né à Addis-Abeba',
    date: '2026-11-20',
    category: 'Vie du réseau',
    excerpt: 'Les responsables de santé numérique ont adopté les textes fondateurs et élu le premier bureau.',
    body: [
      'Réunis les 19 et 20 novembre 2026 à Addis-Abeba, les responsables de santé numérique des États membres ont créé le réseau.',
      'Le premier bureau a un mandat d’un an. Sa mission : formaliser le réseau, rédiger le règlement intérieur et préparer le plan d’actions.',
      'Les travaux démarrent officiellement en janvier 2027.',
    ],
    tone: '',
  },
  {
    slug: 'feuille-de-route-2027',
    title: 'Une feuille de route pour 2027',
    date: '2026-12-02',
    category: 'Bureau',
    excerpt: 'Le bureau prépare le règlement intérieur et le plan d’actions des deux prochaines années.',
    body: [
      'Le bureau a tenu sa première réunion de travail en ligne.',
      'Trois chantiers sont lancés : le règlement intérieur, la feuille de route et le plan d’actions.',
    ],
    tone: 'green',
  },
  {
    slug: 'cooperation-sud-sud',
    title: 'Coopération Sud-Sud : premiers binômes entre pays',
    date: '2026-12-05',
    category: 'Compétences',
    excerpt: 'Six pays se portent volontaires pour partager leur expérience de déploiement.',
    body: [
      'La commission Renforcement des compétences met en relation des pays avancés et des pays qui démarrent.',
      'Chaque binôme organise un échange par trimestre.',
    ],
    tone: 'gold',
  },
];

export const RESOURCES: ResourceItem[] = [
  { id: 'r1', title: 'Note conceptuelle du réseau', type: 'PDF', category: 'Statuts', size: '420 Ko', date: '2026-11-20', access: 'public' },
  { id: 'r2', title: 'Statuts adoptés à Addis-Abeba', type: 'PDF', category: 'Statuts', size: '610 Ko', date: '2026-11-20', access: 'public' },
  { id: 'r3', title: 'Compte rendu de l’assemblée générale constitutive', type: 'PDF', category: 'Compte rendu', size: '1,2 Mo', date: '2026-11-28', access: 'membres', pages: 14, summary: 'Adoption des statuts, élection du bureau, proposition des six commissions thématiques et calendrier 2027.' },
  { id: 'r9', title: 'Compte rendu de la session du bureau du 3 décembre', type: 'PDF', category: 'Compte rendu', size: '234 Ko', date: '2026-12-04', access: 'membres', pages: 6, summary: 'Feuille de route 2027, installation des commissions et préparation du lancement officiel.' },
  { id: 'r4', title: 'Revue des stratégies nationales de santé numérique', type: 'XLS', category: 'Étude', pole: 'gouvernance', size: '640 Ko', date: '2026-12-01', access: 'membres', pages: 22, summary: 'Comparaison des stratégies nationales de 34 pays : gouvernance, financement, état de mise en œuvre.' },
  { id: 'r5', title: 'Guide continental d’échange des données de santé, synthèse', type: 'PDF', category: 'Guide', pole: 'donnees', size: '880 Ko', date: '2026-10-15', access: 'public' },
  { id: 'r6', title: 'Modèle de feuille de route pays', type: 'DOC', category: 'Guide', pole: 'gouvernance', size: '210 Ko', date: '2026-12-03', access: 'membres', pages: 9, summary: 'Trame à compléter par chaque pays : priorités, jalons, budget et indicateurs de suivi.' },
  { id: 'r7', title: 'Règlement intérieur, projet', type: 'PDF', category: 'Statuts', size: '330 Ko', date: '2026-12-04', access: 'membres', pages: 11, summary: 'Projet soumis aux membres : fonctionnement du bureau, des commissions et des assemblées.' },
  { id: 'r8', title: 'Catalogue de formations 2027', type: 'PDF', category: 'Guide', pole: 'competences', size: '1,6 Mo', date: '2026-12-05', access: 'public' },
];

function seats(group: string, titles: string[]): BoardSeat[] {
  return titles.map((title) => ({ group, title, holder: '', country: '' }));
}

const ADJ = ['Premier adjoint', 'Deuxième adjoint', 'Troisième adjoint'];

export const BOARD: BoardSeat[] = [
  ...seats('Présidence', ['Président', 'Premier vice-président', 'Deuxième vice-président', 'Troisième vice-président', 'Quatrième vice-président']),
  ...seats('Secrétariat', ['Secrétaire général', ...ADJ.slice(0, 2)]),
  ...seats('Trésorerie', ['Trésorier', ...ADJ.slice(0, 2)]),
  ...seats('Communication', ['Responsable de la communication', ...ADJ]),
  ...seats('Renforcement des compétences', ['Responsable', ...ADJ]),
  ...seats('Gouvernance électronique de la santé', ['Responsable', ...ADJ]),
  ...seats('Échange des données de santé', ['Responsable', ...ADJ]),
];

export const PARTNERS: Partner[] = [
  { name: 'Africa CDC', tier: 'Institutionnel' },
  { name: 'OMS Afro', tier: 'Institutionnel' },
];

export const NOTIFICATIONS: NotificationItem[] = [
  { id: 'n1', text: 'Nouveau document dans la commission Gouvernance : Modèle de feuille de route pays.', date: '2026-12-03', read: false },
  { id: 'n2', text: 'Votre inscription au lancement officiel est confirmée.', date: '2026-12-02', read: false },
  { id: 'n3', text: 'Rappel : cotisation 2027 à régler avant le 31 janvier.', date: '2026-12-01', read: true },
  { id: 'n4', text: 'Bienvenue dans le réseau. Complétez votre profil pour apparaître dans l’annuaire.', date: '2026-11-21', read: true },
];

export const ACTIVITIES: Activity[] = [
  { who: 'Kwame M.', initials: 'KM', color: '#2F5F8F', text: 'a partagé une note sur les standards d’échange', pole: 'Données', when: 'il y a 2 h' },
  { who: 'Grace W.', initials: 'GW', color: '#0A7D4F', text: 'propose une réunion le 10 décembre, 15:00 GMT', pole: 'Partenariats', when: 'hier' },
  { who: 'Moussa T.', initials: 'MT', color: '#9A3412', text: 'a répondu à votre question sur le financement', pole: 'Gouvernance', when: 'il y a 2 jours' },
];
