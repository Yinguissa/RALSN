import { ApiCall, AuditEntry } from '../models';

// Historique d'exemple pour l'écran d'audit. À supprimer avec le backend.
// Les dates sont calculées à partir de maintenant pour que la démo reste vraisemblable.

const MIN = 60_000;
const ago = (minutes: number) => new Date(Date.now() - minutes * MIN).toISOString();

type Seed = Omit<AuditEntry, 'id' | 'at'> & { minutesAgo: number };

const SEED: Seed[] = [
  { minutesAgo: 12, actor: 'admin@ralsn.org', role: 'bureau', category: 'connexion', action: 'Connexion au back-office', target: 'Session', status: 'ok', ip: '197.149.12.40', details: { Navigateur: 'Chrome 141, macOS', Méthode: 'E-mail et mot de passe' } },
  { minutesAgo: 38, actor: 'visiteur', role: 'visiteur', category: 'connexion', action: 'Échec de connexion', target: 'tresor@ralsn.org', status: 'refus', ip: '41.82.200.17', details: { Motif: 'Mot de passe incorrect', Tentative: '3 sur 5' } },
  { minutesAgo: 55, actor: 'admin@ralsn.org', role: 'bureau', category: 'adhesion', action: 'Demande validée', target: 'RL-2026-0118', status: 'ok', ip: '197.149.12.40', details: { 'Ancien statut': 'En examen', 'Nouveau statut': 'Validée' } },
  { minutesAgo: 140, actor: 'communication@ralsn.org', role: 'editeur', category: 'contenu', action: 'Actualité publiée', target: 'Coopération Sud-Sud : premiers binômes', status: 'ok', ip: '102.176.9.88' },
  { minutesAgo: 190, actor: 'tresorerie@ralsn.org', role: 'bureau', category: 'paiement', action: 'Relances envoyées', target: '3 membres', status: 'ok', ip: '196.200.44.3', details: { Canal: 'E-mail', Modèle: 'Relance cotisation 2027' } },
  { minutesAgo: 260, actor: 'tresorerie@ralsn.org', role: 'bureau', category: 'paiement', action: 'Paiement Mobile Money', target: 'Cotisation n° 0042', status: 'erreur', ip: '196.200.44.3', details: { Opérateur: 'Orange Money', Code: 'TIMEOUT', Montant: '[MONTANT] USD' } },
  { minutesAgo: 420, actor: 'president@ralsn.org', role: 'super-admin', category: 'acces', action: 'Rôle modifié', target: 'communication@ralsn.org', status: 'ok', ip: '154.73.21.9', details: { 'Ancien rôle': 'Bureau', 'Nouveau rôle': 'Éditeur' } },
  { minutesAgo: 600, actor: 'admin@ralsn.org', role: 'bureau', category: 'membre', action: 'Membre suspendu', target: 'Kwame Mensah', status: 'ok', ip: '197.149.12.40', details: { Motif: 'Cotisation non payée depuis 2025' } },
  { minutesAgo: 1_380, actor: 'visiteur', role: 'visiteur', category: 'adhesion', action: "Demande d'adhésion envoyée", target: 'RL-2026-0142', status: 'ok', ip: '105.235.66.12', details: { Pays: 'Sénégal', Catégorie: 'Membre titulaire' } },
  { minutesAgo: 1_500, actor: 'editeur@ralsn.org', role: 'editeur', category: 'contenu', action: 'Suppression refusée', target: 'Statuts du réseau (PDF)', status: 'refus', ip: '102.176.9.88', details: { Motif: "Droit réservé au bureau" } },
  { minutesAgo: 2_900, actor: 'president@ralsn.org', role: 'super-admin', category: 'apparence', action: 'Apparence du site modifiée', target: "Bandeau d'annonce", status: 'ok', ip: '154.73.21.9' },
  { minutesAgo: 4_300, actor: 'admin@ralsn.org', role: 'bureau', category: 'adhesion', action: 'Complément demandé', target: 'RL-2026-0131', status: 'ok', ip: '197.149.12.40', details: { Pièce: 'Lettre de nomination' } },
  { minutesAgo: 5_800, actor: 'visiteur', role: 'visiteur', category: 'connexion', action: 'Échec de connexion', target: 'admin@ralsn.org', status: 'refus', ip: '185.220.101.4', details: { Motif: 'Compte bloqué 15 minutes', Tentative: '5 sur 5' } },
  { minutesAgo: 8_600, actor: 'donnees@ralsn.org', role: 'responsable-pole', category: 'contenu', action: 'Document ajouté', target: 'Commission Données : grille d’interopérabilité', status: 'ok', ip: '41.207.18.250' },
  { minutesAgo: 12_000, actor: 'president@ralsn.org', role: 'super-admin', category: 'acces', action: 'Utilisateur invité', target: 'auditeur@ralsn.org', status: 'ok', ip: '154.73.21.9', details: { Rôle: 'Auditeur' } },
];

export const AUDIT_HISTORY: AuditEntry[] = SEED.map(({ minutesAgo, ...entry }, i) => ({
  ...entry,
  id: `h-${i + 1}`,
  at: ago(minutesAgo),
}));

type CallSeed = [minutesAgo: number, endpoint: string, status: number, durationMs: number, actor: string];

const CALLS: CallSeed[] = [
  [14, 'GET /api/members', 200, 182, 'admin@ralsn.org'],
  [15, 'POST /api/auth/login', 200, 311, 'admin@ralsn.org'],
  [38, 'POST /api/auth/login', 401, 204, 'visiteur'],
  [39, 'POST /api/auth/login', 401, 198, 'visiteur'],
  [56, 'PATCH /api/membership-requests/:ref', 200, 264, 'admin@ralsn.org'],
  [120, 'GET /api/news', 200, 95, 'visiteur'],
  [141, 'POST /api/news', 201, 342, 'communication@ralsn.org'],
  [191, 'POST /api/payments/reminders', 200, 418, 'tresorerie@ralsn.org'],
  [261, 'POST /api/payments', 504, 30_000, 'tresorerie@ralsn.org'],
  [300, 'GET /api/events', 200, 88, 'visiteur'],
  [421, 'PATCH /api/users/:id/role', 200, 156, 'president@ralsn.org'],
  [601, 'PATCH /api/members/:id', 200, 203, 'admin@ralsn.org'],
  [1_381, 'POST /api/membership-requests', 201, 512, 'visiteur'],
  [1_501, 'DELETE /api/resources/:id', 403, 61, 'editeur@ralsn.org'],
  [2_000, 'GET /api/membership-requests/track', 404, 120, 'visiteur'],
];

export const API_HISTORY: ApiCall[] = CALLS.map(([minutesAgo, endpoint, status, durationMs, actor], i) => {
  const [method, path] = endpoint.split(' ') as [ApiCall['method'], string];
  return { id: `h-${i + 1}`, at: ago(minutesAgo), method, path, status, durationMs, actor };
});
