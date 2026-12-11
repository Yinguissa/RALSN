import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuditService } from '../../../../core/services/audit.service';
import { Role } from '../../../../core/models';
import { ROLE_LABELS } from '../../../../core/models/labels';
import { Icon } from '../../../../shared/components';

// Comptes du back-office, rôles et journal des actions.
@Component({
  selector: 'app-roles-page',
  imports: [Icon, DatePipe, RouterLink],
  templateUrl: './roles.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RolesPage {
  protected readonly labels = ROLE_LABELS;
  protected readonly roleIds: Role[] = ['super-admin', 'bureau', 'responsable-pole', 'editeur', 'auditeur'];

  protected readonly rights = [
    { role: 'Super admin', text: 'Tous les droits, gestion des comptes et des rôles.' },
    { role: 'Bureau', text: 'Adhésions, membres, cotisations, événements et contenus.' },
    { role: 'Responsable de commission', text: 'Documents et réunions de sa commission.' },
    { role: 'Éditeur', text: 'Actualités, ressources publiques et galerie.' },
    { role: 'Auditeur', text: 'Lecture du journal d’audit et des appels API, sans rien modifier.' },
  ];

  protected readonly users = signal<{ name: string; email: string; role: Role }[]>([
    { name: 'Président', email: 'president@ralsn.org', role: 'super-admin' },
    { name: 'Secrétariat général', email: 'admin@ralsn.org', role: 'bureau' },
    { name: 'Trésorerie', email: 'tresorerie@ralsn.org', role: 'bureau' },
    { name: 'Responsable commission Données', email: 'donnees@ralsn.org', role: 'responsable-pole' },
    { name: 'Communication', email: 'communication@ralsn.org', role: 'editeur' },
    { name: 'Commissaire aux comptes', email: 'auditeur@ralsn.org', role: 'auditeur' },
  ]);

  private readonly audit = inject(AuditService);
  /** Les dernières actions sur les rôles et les accès, tirées du journal d'audit. */
  protected readonly log = computed(() => this.audit.entries().filter((e) => e.category === 'acces' || e.category === 'connexion').slice(0, 5));


  setRole(i: number, role: Role) {
    const user = this.users()[i];
    this.users.update((list) => list.map((u, idx) => (idx === i ? { ...u, role } : u)));
    this.audit.record('acces', 'Rôle modifié', user.email, 'ok', {
      'Ancien rôle': this.labels[user.role],
      'Nouveau rôle': this.labels[role],
    });
  }
}
