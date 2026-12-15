import { Role } from './index';

// Ce que chaque rôle voit dans le back-office. Une seule source pour le menu,
// les gardes de route et la page d'accueil après connexion.
// L'API applique les mêmes règles de son côté : ceci n'est que l'affichage.

export type Section =
  | ''
  | 'demandes'
  | 'membres'
  | 'cotisations'
  | 'evenements'
  | 'contenus'
  | 'partenaires'
  | 'apparence'
  | 'audit'
  | 'roles'
  | 'support'
  | 'salon'
  | 'mon-compte';

const TOUT: Section[] = ['', 'demandes', 'membres', 'cotisations', 'evenements', 'contenus', 'partenaires', 'apparence', 'audit', 'support', 'salon', 'roles', 'mon-compte'];

const ACCES: Record<Role, Section[]> = {
  'super-admin': TOUT,
  // Le bureau gère tout, sauf les comptes et les rôles (réservés au super-admin).
  bureau: TOUT.filter((s) => s !== 'roles'),
  // L'éditeur s'occupe du contenu public.
  editeur: ['contenus', 'evenements', 'partenaires', 'salon', 'mon-compte'],
  // L'auditeur consulte, sans rien modifier.
  auditeur: ['', 'audit', 'salon', 'mon-compte'],
  // Le responsable de commission travaille dans l'espace membre (espace de sa commission).
  'responsable-pole': [],
  membre: [],
};

/** Le rôle a-t-il accès au back-office ? */
export function aBackOffice(role: Role | undefined | null): boolean {
  return !!role && ACCES[role].length > 0;
}

/** Le rôle peut-il ouvrir cette page du back-office (chemin sous /admin) ? */
export function peutVoir(role: Role | undefined | null, section: string): boolean {
  return !!role && (ACCES[role] as string[]).includes(section);
}

/** Page d'arrivée après connexion. */
export function accueil(role: Role | undefined | null): string {
  if (!role) return '/connexion';
  const sections = ACCES[role];
  if (!sections.length) return '/espace-membre';
  return '/admin' + (sections[0] ? '/' + sections[0] : '');
}
