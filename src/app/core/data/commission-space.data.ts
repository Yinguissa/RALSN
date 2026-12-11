import { CommissionMeeting, CommissionMessage } from '../models';

// Échanges d'exemple dans les espaces des commissions (réservés à leurs membres).
// Les auteurs renvoient aux membres de members.data.ts.

export const COMMISSION_MESSAGES: CommissionMessage[] = [
  {
    id: 'cm1',
    pole: 'gouvernance',
    authorId: 'm6',
    text: 'Bienvenue dans l’espace de la commission. Merci de déposer d’ici le 18 décembre la dernière version de votre stratégie nationale : nous préparons la revue comparée 2027.',
    at: '2026-12-08T09:12:00',
    pinned: true,
    likes: ['m1', 'm3'],
  },
  {
    id: 'cm2',
    pole: 'gouvernance',
    authorId: 'm3',
    text: 'Le Maroc partagera sa feuille de route 2025-2030 en français et en arabe. Faut-il une version anglaise pour la revue ?',
    at: '2026-12-09T14:40:00',
    likes: [],
    replies: [{ authorId: 'm6', text: 'Oui si possible, au moins la synthèse. Merci Fatima.', at: '2026-12-09T16:05:00' }],
  },
  {
    id: 'cm3',
    pole: 'gouvernance',
    authorId: 'm7',
    text: 'J’ai mis en ligne le modèle de feuille de route pays dans les documents de la commission. Vos retours sont les bienvenus avant la réunion de jeudi.',
    at: '2026-12-11T08:30:00',
    likes: ['m6'],
  },
  {
    id: 'cm4',
    pole: 'donnees',
    authorId: 'm2',
    text: 'Note partagée sur l’adoption des standards d’échange (HL7 FHIR, OpenHIE). Elle servira de base à notre atelier de mars.',
    at: '2026-12-10T10:00:00',
    pinned: true,
    likes: ['m5', 'm9'],
  },
  {
    id: 'cm5',
    pole: 'donnees',
    authorId: 'm9',
    text: 'Le Rwanda peut présenter son registre national des établissements de santé lors du webinaire du 4 mars.',
    at: '2026-12-11T07:45:00',
    likes: [],
  },
  {
    id: 'cm6',
    pole: 'competences',
    authorId: 'm4',
    text: 'Le catalogue de formations 2027 est publié. Proposez les binômes pays pour le programme de mentorat avant fin janvier.',
    at: '2026-12-06T11:00:00',
    pinned: true,
    likes: ['m7'],
  },
  {
    id: 'cm7',
    pole: 'partenariats',
    authorId: 'm5',
    text: 'Je propose une réunion le 10 décembre à 15:00 GMT pour lancer la cartographie des appuis des partenaires.',
    at: '2026-12-05T09:00:00',
    likes: ['m10'],
  },
  {
    id: 'cm8',
    pole: 'communication',
    authorId: 'm8',
    text: 'La charte de communication est prête. Merci d’envoyer vos photos du lancement pour la galerie du site.',
    at: '2026-12-07T15:20:00',
    pinned: true,
    likes: [],
  },
];

export const COMMISSION_MEETINGS: CommissionMeeting[] = [
  { pole: 'gouvernance', title: 'Réunion mensuelle de la commission', at: '2026-12-17T15:00:00', place: 'En ligne', online: true },
  { pole: 'donnees', title: 'Préparation de l’atelier interopérabilité', at: '2026-12-15T14:00:00', place: 'En ligne', online: true },
  { pole: 'competences', title: 'Comité du programme de mentorat', at: '2027-01-08T10:00:00', place: 'En ligne', online: true },
  { pole: 'partenariats', title: 'Cartographie des appuis, point d’étape', at: '2027-01-12T15:00:00', place: 'En ligne', online: true },
  { pole: 'communication', title: 'Plan de communication du lancement', at: '2026-12-16T11:00:00', place: 'En ligne', online: true },
  { pole: 'anciens', title: 'Rencontre des anciens directeurs', at: '2027-01-21T16:00:00', place: '[VILLE], [LIEU]', online: false },
];

/** Messages déjà lus par le membre connecté (démo). Le reste compte comme « nouveau ». */
export const READ_MESSAGES = ['cm1', 'cm2', 'cm4'];
