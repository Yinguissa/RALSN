import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuditService } from '../../../../core/services/audit.service';
import { AdminAccount, AdminContentService } from '../../../../core/services/admin-content.service';
import { errorMessage } from '../../../../core/services/api';
import { Role } from '../../../../core/models';
import { ROLE_LABELS } from '../../../../core/models/labels';

// Comptes du back-office, rôles et journal des actions.
@Component({
  selector: 'app-roles-page',
  imports: [DatePipe, RouterLink],
  templateUrl: './roles.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RolesPage {
  protected readonly labels = ROLE_LABELS;
  protected readonly roleIds: Role[] = ['super-admin', 'bureau', 'responsable-pole', 'editeur', 'auditeur', 'membre'];

  protected readonly rights = [
    { role: 'Super admin', text: 'Tous les droits, gestion des comptes et des rôles.' },
    { role: 'Bureau', text: 'Adhésions, membres, cotisations, événements et contenus.' },
    { role: 'Responsable de commission', text: 'Documents et réunions de sa commission.' },
    { role: 'Éditeur', text: 'Actualités, ressources publiques et galerie.' },
    { role: 'Auditeur', text: 'Lecture du journal d’audit et des appels API, sans rien modifier.' },
  ];

  private readonly admin = inject(AdminContentService);
  protected readonly users = signal<AdminAccount[]>([]);
  protected readonly notice = signal('');

  private readonly audit = inject(AuditService);
  /** Les dernières actions sur les rôles et les accès, tirées du journal d'audit. */
  protected readonly log = computed(() => this.audit.entries().filter((e) => e.category === 'acces' || e.category === 'connexion').slice(0, 5));


  constructor() {
    this.admin.accounts().subscribe((list) => this.users.set(list));
    this.audit.load();
  }

  setRole(i: number, role: Role) {
    const user = this.users()[i];
    this.admin.setRole(user.id, role).subscribe({
      next: () => {
        this.users.update((list) => list.map((u, idx) => (idx === i ? { ...u, role } : u)));
        this.notice.set(`${user.name} : ${this.labels[role]}. Le changement s’applique à sa prochaine connexion.`);
      },
      error: (e) => {
        this.notice.set(errorMessage(e));
        this.users.update((list) => [...list]);
      },
    });
  }
}
