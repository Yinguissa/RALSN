import { MemberCategory, RequestStatus } from './index';

// Libellés affichés à l'écran pour les valeurs techniques.

export const CATEGORY_LABELS: Record<MemberCategory, string> = {
  titulaire: 'Membre titulaire',
  ancien: 'Ancien responsable',
  associe: 'Membre associé',
  partenaire: 'Partenaire',
  honneur: "Membre d'honneur",
};

export const CATEGORY_DETAILS: { id: MemberCategory; hint: string; fee: string }[] = [
  { id: 'titulaire', hint: 'Responsable national de la santé numérique en poste.', fee: '[MONTANT] USD / an' },
  { id: 'ancien', hint: 'Ancien directeur ou responsable de la santé numérique.', fee: '[MONTANT] USD / an' },
  { id: 'associe', hint: 'Expert, adjoint ou cadre d’une équipe nationale.', fee: '[MONTANT] USD / an' },
  { id: 'partenaire', hint: 'Partenaire technique ou financier, institution.', fee: 'Selon formule' },
  { id: 'honneur', hint: 'Sur proposition du bureau uniquement.', fee: 'Gratuit' },
];

export const STATUS_LABELS: Record<RequestStatus, string> = {
  nouvelle: 'Nouvelle',
  'en-examen': 'En examen',
  complement: 'Complément demandé',
  validee: 'Validée',
  refusee: 'Refusée',
};

export const FEE_LABELS = {
  'a-jour': 'À jour',
  'en-retard': 'En retard',
  'non-paye': 'Non payée',
} as const;

export const ROLE_LABELS = {
  membre: 'Membre',
  'super-admin': 'Super admin',
  bureau: 'Bureau',
  'responsable-pole': 'Responsable de commission',
  editeur: 'Éditeur',
  auditeur: 'Auditeur',
} as const;

export const AUDIT_CATEGORY_LABELS = {
  connexion: 'Connexion',
  adhesion: 'Adhésion',
  membre: 'Membres',
  contenu: 'Contenus',
  paiement: 'Paiements',
  apparence: 'Apparence',
  acces: 'Rôles et accès',
} as const;

export const AUDIT_STATUS_LABELS = {
  ok: 'Réussi',
  refus: 'Refusé',
  erreur: 'Erreur',
} as const;
