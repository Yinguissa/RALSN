// Modèles de données partagés par les services et les écrans.
// Ils décrivent ce que le backend devra renvoyer.

import { SubRegion } from '../config/site.config';

export type Role = 'membre' | 'super-admin' | 'bureau' | 'responsable-pole' | 'editeur' | 'auditeur';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
  memberId?: string;
}

export type MemberCategory = 'titulaire' | 'ancien' | 'associe' | 'partenaire' | 'honneur';

export interface Member {
  id: string;
  number: string;
  firstName: string;
  lastName: string;
  title: string;
  organization: string;
  country: string;
  subRegion: SubRegion;
  category: MemberCategory;
  poles: string[];
  email: string;
  phone?: string;
  linkedin?: string;
  bio?: string;
  joinedAt: string;
  /** Photo de profil (URL ou image en data: URL envoyée depuis le profil). */
  photo?: string;
  city?: string;
  /** Visible dans l'annuaire des membres (oui par défaut). */
  listed?: boolean;
  /** Téléphone visible des autres membres. */
  showPhone?: boolean;
  /** Résumé hebdomadaire par e-mail. */
  digest?: boolean;
  status: 'actif' | 'suspendu';
  feeStatus: 'a-jour' | 'en-retard' | 'non-paye';
  color: string;
}

export interface Pole {
  slug: string;
  name: string;
  short: string;
  icon: string;
  mission: string;
  themes: string[];
  lead: string;
  membersCount: number;
  productions: string[];
  /** Photo d'illustration (16/9). Sans fichier, un visuel aux couleurs du réseau s'affiche. */
  image?: string;
}

/** Photo d'un album de la galerie. */
export interface GalleryPhoto {
  id?: string;
  src: string;
  /** Miniature (~480 px) pour les grilles ; src reste la grande image. */
  thumb?: string;
  alt: string;
}

/** Album de la galerie : une réunion, un atelier, un événement. */
export interface GalleryAlbum {
  slug: string;
  title: string;
  date: string;
  place: string;
  summary?: string;
  photos: GalleryPhoto[];
  /** Index de la photo de couverture dans photos (0 par défaut). */
  cover?: number;
  /** Back-office : album visible sur le site. */
  published?: boolean;
  /** Identifiant YouTube du film de l'événement. */
  video?: string;
}

export interface EventItem {
  slug: string;
  title: string;
  type: 'Assemblée générale' | 'Session du bureau' | 'Webinaire' | 'Atelier' | 'Forum';
  date: string;
  endDate?: string;
  time: string;
  place: string;
  online: boolean;
  summary: string;
  program: { time: string; label: string }[];
  speakers: string[];
  seats: number;
  registered: number;
  membersOnly: boolean;
  /** Back-office : BROUILLON, PUBLIE ou ANNULE. */
  status?: string;
  /** Lien de visioconférence (back-office uniquement). */
  link?: string;
}

export interface NewsItem {
  slug: string;
  title: string;
  date: string;
  category: string;
  excerpt: string;
  body: string[];
  tone: '' | 'green' | 'gold';
  id?: string;
  /** Photo de couverture, et sa miniature pour les cartes. */
  image?: string;
  imageThumb?: string;
  /** Identifiant YouTube. */
  video?: string;
  /** Back-office : BROUILLON ou PUBLIEE. */
  status?: string;
}

export interface ResourceItem {
  id: string;
  title: string;
  type: 'PDF' | 'XLS' | 'DOC';
  category: 'Stratégie' | 'Compte rendu' | 'Guide' | 'Statuts' | 'Étude';
  pole?: string;
  size: string;
  date: string;
  access: 'public' | 'membres';
  /** Résumé affiché dans la liseuse des documents réservés. */
  summary?: string;
  pages?: number;
  /** Adresse du fichier : directe pour un document public, /api/resources/:id/file pour un document réservé. */
  url?: string;
}

export interface BoardSeat {
  id?: string;
  memberId?: string;
  group: string;
  title: string;
  holder: string;
  country: string;
}

export type RequestStatus = 'nouvelle' | 'en-examen' | 'complement' | 'validee' | 'refusee';

export interface MembershipRequest {
  reference: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  title: string;
  organization: string;
  country: string;
  subRegion: SubRegion | '';
  orgType: string;
  teamSize: string;
  category: MemberCategory;
  poles: string[];
  motivation: string;
  directoryConsent: boolean;
  submittedAt: string;
  status: RequestStatus;
  internalNote?: string;
  messageToApplicant?: string;
}

export interface Payment {
  id: string;
  memberId: string;
  memberName: string;
  year: number;
  amount: string;
  method: 'Mobile money' | 'Virement' | 'Carte bancaire';
  date: string;
  status: 'payee' | 'en-attente';
}

export interface NotificationItem {
  id: string;
  text: string;
  date: string;
  read: boolean;
  link?: string;
  /** ACTUALITE, EVENEMENT, ANNULATION, DOCUMENT, GALERIE, PARTENAIRE, COMMISSION, COTISATION… */
  type?: string;
}

export interface Partner {
  id?: string;
  name: string;
  tier: 'Or' | 'Argent' | 'Bronze' | 'Institutionnel';
  logo?: string;
  url?: string;
}

// Espace d'échange d'une commission (réservé à ses membres)

export interface CommissionMessage {
  id: string;
  pole: string;
  authorId: string;
  text: string;
  at: string; // date ISO
  /** Message du responsable de la commission (mis en avant). */
  pinned?: boolean;
  replies?: { authorId: string; text: string; at: string }[];
  likes: string[];
}

export interface CommissionMeeting {
  pole: string;
  title: string;
  at: string;
  place: string;
  online: boolean;
  link?: string;
}

/** Appareil sur lequel le code de connexion n'est plus demandé pendant 30 jours. */
export interface TrustedDevice {
  id: string;
  label: string;
  kind: 'laptop' | 'mobile';
  lastSeen: string;
  validUntil: string;
  current?: boolean;
}

export interface Activity {
  who: string;
  initials: string;
  color: string;
  text: string;
  pole: string;
  when: string;
}

// Audit

export type AuditCategory = 'connexion' | 'adhesion' | 'membre' | 'contenu' | 'paiement' | 'apparence' | 'acces';
export type AuditStatus = 'ok' | 'refus' | 'erreur';

/** Une action faite sur la plateforme. Le backend devra les conserver sans possibilité de modification. */
export interface AuditEntry {
  id: string;
  at: string; // date ISO
  actor: string; // e-mail, ou « visiteur »
  role: Role | 'visiteur';
  category: AuditCategory;
  action: string;
  target: string;
  status: AuditStatus;
  ip: string;
  details?: Record<string, string>;
}

export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

/** Un appel à l'API, tel que vu par le navigateur. */
export interface ApiCall {
  id: string;
  at: string;
  method: HttpMethod;
  path: string;
  status: number;
  durationMs: number;
  actor: string;
}
