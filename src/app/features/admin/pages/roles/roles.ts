import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Role } from '../../../../core/models';
import { ROLE_LABELS } from '../../../../core/models/labels';
import { Icon } from '../../../../shared/components';

// Comptes du back-office, rôles et journal des actions.
@Component({
  selector: 'app-roles-page',
  imports: [Icon],
  templateUrl: './roles.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RolesPage {
  protected readonly labels = ROLE_LABELS;
  protected readonly roleIds: Role[] = ['super-admin', 'bureau', 'responsable-pole', 'editeur'];

  protected readonly rights = [
    { role: 'Super admin', text: 'Tous les droits, gestion des comptes et des rôles.' },
    { role: 'Bureau', text: 'Adhésions, membres, cotisations, événements et contenus.' },
    { role: 'Responsable de pôle', text: 'Documents et réunions de son pôle.' },
    { role: 'Éditeur', text: 'Actualités, ressources publiques et galerie.' },
  ];

  protected readonly users = signal<{ name: string; email: string; role: Role }[]>([
    { name: 'Président', email: 'president@ralsn.org', role: 'super-admin' },
    { name: 'Secrétariat général', email: 'admin@ralsn.org', role: 'bureau' },
    { name: 'Trésorerie', email: 'tresorerie@ralsn.org', role: 'bureau' },
    { name: 'Responsable pôle Données', email: 'donnees@ralsn.org', role: 'responsable-pole' },
    { name: 'Communication', email: 'communication@ralsn.org', role: 'editeur' },
  ]);

  protected readonly log = [
    { who: 'Secrétariat général', what: 'a validé la demande RL-2026-0118', when: "Aujourd'hui, 10:42" },
    { who: 'Communication', what: 'a publié « Coopération Sud-Sud : premiers binômes »', when: 'Hier, 16:05' },
    { who: 'Trésorerie', what: 'a envoyé 3 relances de cotisation', when: '4 déc., 09:12' },
    { who: 'Président', what: 'a donné le rôle Éditeur à communication@ralsn.org', when: '2 déc., 18:30' },
  ];

  setRole(i: number, role: Role) {
    this.users.update((list) => list.map((u, idx) => (idx === i ? { ...u, role } : u)));
  }
}
