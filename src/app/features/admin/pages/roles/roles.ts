import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuditService } from '../../../../core/services/audit.service';
import { AuthService } from '../../../../core/services/auth.service';
import { AdminAccount, AdminContentService } from '../../../../core/services/admin-content.service';
import { errorMessage } from '../../../../core/services/api';
import { Role } from '../../../../core/models';
import { ROLE_LABELS } from '../../../../core/models/labels';
import { ConfirmService } from '../../../../shared/components/confirm-dialog';

// Comptes du back-office, rôles et journal des actions.
@Component({
  selector: 'app-roles-page',
  imports: [DatePipe, RouterLink, FormsModule],
  templateUrl: './roles.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RolesPage {
  protected readonly labels = ROLE_LABELS;
  protected readonly roleIds: Role[] = ['super-admin', 'bureau', 'responsable-pole', 'editeur', 'auditeur', 'membre'];

  protected readonly rights = [
    { role: 'Super admin', text: 'Tous les droits, gestion des comptes et des rôles.' },
    { role: 'Bureau', text: 'Adhésions, membres, cotisations, événements, contenus, partenaires, apparence et audit.' },
    { role: 'Responsable de commission', text: 'Pas de back-office : gère les documents et réunions de sa commission depuis l’espace membre.' },
    { role: 'Éditeur', text: 'Contenus du site (actualités, documents, galerie), événements et partenaires.' },
    { role: 'Auditeur', text: 'Tableau de bord et journal d’audit, en lecture seule.' },
  ];

  private readonly admin = inject(AdminContentService);
  private readonly confirm = inject(ConfirmService);
  /** Identifiant du compte connecté : on ne peut pas changer son propre rôle. */
  private readonly auth = inject(AuthService);
  protected readonly me = computed(() => this.auth.user()?.id);
  protected readonly users = signal<AdminAccount[]>([]);
  protected readonly notice = signal('');
  protected readonly inviting = signal(false);
  protected readonly sending = signal(false);
  protected readonly inviteError = signal('');
  protected invite = { firstName: '', lastName: '', email: '', role: 'bureau' as Role };
  protected readonly adminRoles: Role[] = ['bureau', 'editeur', 'responsable-pole', 'auditeur', 'super-admin'];

  private readonly audit = inject(AuditService);
  /** Les dernières actions sur les rôles et les accès, tirées du journal d'audit. */
  protected readonly log = computed(() => this.audit.entries().filter((e) => e.category === 'acces' || e.category === 'connexion').slice(0, 5));


  constructor() {
    this.admin.accounts().subscribe((list) => this.users.set(list));
    this.audit.load();
  }

  async sendInvite() {
    const i = this.invite;
    if (!i.email.trim()) {
      this.inviteError.set("Indiquez l'adresse e-mail.");
      return;
    }
    const nom = `${i.firstName} ${i.lastName}`.trim();
    const ok = await this.confirm.ask({
      title: 'Ajouter cet administrateur ?',
      message: "Un e-mail lui sera envoyé pour choisir son mot de passe. S'il est déjà membre, il reçoit simplement le rôle.",
      details: [
        ...(nom ? [{ label: 'Nom', value: nom }] : []),
        { label: 'E-mail', value: i.email.trim() },
        { label: 'Rôle', value: this.labels[i.role] },
      ],
      confirmLabel: "Envoyer l'invitation",
      icon: 'mail',
    });
    if (!ok) return;
    this.sending.set(true);
    this.inviteError.set('');
    this.admin.inviteAdmin({ ...i, email: i.email.trim() }).subscribe({
      next: (u) => {
        this.sending.set(false);
        this.inviting.set(false);
        this.users.update((list) => [...list.filter((x) => x.id !== u.id), u]);
        this.notice.set(`${u.name} a reçu un e-mail pour accéder au back-office (${this.labels[u.role as Role]}).`);
        this.invite = { firstName: '', lastName: '', email: '', role: 'bureau' };
      },
      error: (e) => {
        this.sending.set(false);
        this.inviteError.set(errorMessage(e));
      },
    });
  }

  async setRole(i: number, role: Role, event?: Event) {
    const user = this.users()[i];
    const select = event?.target as HTMLSelectElement | undefined;
    if (role === user.role) return;
    const retrait = role === 'membre';
    const ok = await this.confirm.ask({
      title: retrait ? 'Retirer l’accès au back-office ?' : 'Changer le rôle ?',
      message: retrait
        ? `${user.name} ne pourra plus ouvrir le back-office. Sa session en cours sera fermée immédiatement.`
        : `${user.name} sera déconnecté et retrouvera le back-office avec ses nouveaux droits à sa prochaine connexion.`,
      details: [
        { label: 'Rôle actuel', value: this.labels[user.role as Role] },
        { label: 'Nouveau rôle', value: this.labels[role] },
      ],
      confirmLabel: retrait ? 'Retirer l’accès' : 'Changer le rôle',
      tone: retrait ? 'danger' : 'brand',
      icon: retrait ? 'lock' : 'key',
    });
    if (!ok) {
      if (select) select.value = user.role; // la liste revient au rôle réel
      return;
    }
    this.admin.setRole(user.id, role).subscribe({
      next: () => {
        this.users.update((list) => list.map((u, idx) => (idx === i ? { ...u, role } : u)));
        this.notice.set(
          role === 'membre'
            ? `${user.name} n'a plus accès au back-office.`
            : `${user.name} est maintenant ${this.labels[role]}. Sa session a été fermée : il se reconnectera avec ces droits.`,
        );
        if (role === 'membre') this.users.update((list) => list.filter((u) => u.id !== user.id));
      },
      error: (e) => {
        this.notice.set(errorMessage(e));
        if (select) select.value = user.role; // la liste revient au rôle réel
      },
    });
  }
}
