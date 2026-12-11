import { Member } from '../../../core/models';

export interface CompletionStep {
  key: string;
  label: string;
  done: boolean;
  anchor: string;
}

/** Ce qui rend un profil complet dans l'annuaire. */
export function profileSteps(m: Member): CompletionStep[] {
  return [
    { key: 'photo', label: 'Ajouter une photo', done: !!m.photo, anchor: 'identite' },
    { key: 'bio', label: 'Écrire une présentation', done: !!m.bio?.trim(), anchor: 'identite' },
    { key: 'phone', label: 'Indiquer un téléphone', done: !!m.phone?.trim() && !m.phone.includes('['), anchor: 'coordonnees' },
    { key: 'linkedin', label: 'Lier votre profil LinkedIn', done: !!m.linkedin && m.linkedin !== '#', anchor: 'coordonnees' },
    { key: 'poles', label: 'Rejoindre une commission', done: m.poles.length > 0, anchor: 'commissions' },
  ];
}

export function profileScore(m: Member): number {
  const steps = profileSteps(m);
  // Nom, fonction et organisation sont déjà remplis à l'adhésion : ils comptent pour 30 %.
  return Math.round(30 + (70 * steps.filter((s) => s.done).length) / steps.length);
}
