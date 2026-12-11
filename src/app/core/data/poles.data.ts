import { Pole } from '../models';

// Commissions thématiques du réseau (appelées « pôles » dans le code).
// Photos : déposer public/images/commissions/<slug>.jpg (format 16/9).

export const POLES: Pole[] = [
  {
    slug: 'gouvernance',
    image: '/images/commissions/gouvernance.jpg',
    name: 'Gouvernance électronique de la santé',
    short: 'Gouvernance',
    icon: 'shield',
    mission:
      'Aider les pays à piloter leur stratégie nationale de santé numérique : cadres juridiques, financement, suivi et évaluation.',
    themes: ['Stratégies nationales', 'Cadres juridiques', 'Financement durable', 'Indicateurs de suivi'],
    lead: 'Responsable du renforcement de la gouvernance électronique de la santé',
    membersCount: 18,
    productions: ['Revue des stratégies nationales 2026', 'Modèle de feuille de route pays'],
  },
  {
    slug: 'donnees',
    image: '/images/commissions/donnees.jpg',
    name: 'Échange des données de santé',
    short: 'Données',
    icon: 'share',
    mission:
      "Faciliter l'interopérabilité des systèmes et l'application du guide continental d'échange des données de santé.",
    themes: ['Interopérabilité', 'Normes et standards', 'Protection des données', 'Registres nationaux'],
    lead: "Responsable de l'échange des données de santé",
    membersCount: 21,
    productions: ["Note sur l'adoption des standards d'échange", 'Liste des registres nationaux'],
  },
  {
    slug: 'competences',
    image: '/images/commissions/competences.jpg',
    name: 'Renforcement des compétences',
    short: 'Compétences',
    icon: 'graduation',
    mission:
      'Former les équipes nationales et partager les bonnes pratiques entre pays, dans un esprit de coopération Sud-Sud.',
    themes: ['Formations', 'Mentorat entre pays', 'Certifications', 'Bourses et échanges'],
    lead: 'Responsable du renforcement des compétences',
    membersCount: 16,
    productions: ['Catalogue de formations 2027', 'Programme de mentorat'],
  },
  {
    slug: 'partenariats',
    image: '/images/commissions/partenariats.jpg',
    name: 'Partenariats et alignement',
    short: 'Partenariats',
    icon: 'handshake',
    mission:
      "Améliorer le dialogue entre gouvernements et partenaires techniques et financiers, et aligner leurs appuis sur les stratégies nationales.",
    themes: ['Coordination des donneurs', 'Africa CDC et OMS', 'Cartographie des appuis', 'Plaidoyer'],
    lead: 'Premier vice-président',
    membersCount: 12,
    productions: ['Cartographie des projets financés'],
  },
  {
    slug: 'communication',
    image: '/images/commissions/communication.jpg',
    name: 'Communication et visibilité',
    short: 'Communication',
    icon: 'megaphone',
    mission: 'Faire connaître le réseau, ses travaux et les réussites des pays membres.',
    themes: ['Site et réseaux sociaux', 'Lettre trimestrielle', 'Relations presse'],
    lead: 'Responsable de la communication',
    membersCount: 9,
    productions: ['Charte de communication', 'Lettre n° 1'],
  },
  {
    slug: 'anciens',
    image: '/images/commissions/anciens.jpg',
    name: 'Communauté des anciens directeurs',
    short: 'Anciens',
    icon: 'users',
    mission:
      "Garder l'expérience des anciens directeurs de santé numérique au service du continent et des nouveaux responsables.",
    themes: ['Transmission', 'Conseil aux pays', 'Mémoire du réseau'],
    lead: 'À désigner par le bureau',
    membersCount: 7,
    productions: [],
  },
];
