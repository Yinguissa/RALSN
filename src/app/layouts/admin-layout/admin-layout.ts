import { MessagingService } from '../../core/services/messaging.service';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { peutVoir } from '../../core/models/access';
import { ROLE_LABELS } from '../../core/models/labels';
import { AuthService } from '../../core/services/auth.service';
import { MembershipService } from '../../core/services/membership.service';
import { ConfirmService, Icon, Logo } from '../../shared/components';
import { InitialsPipe } from '../../shared/pipes/initials.pipe';
import { SidebarState } from '../shell/sidebar-state';

// Gabarit à barre latérale verte et or, repliable (styles dans src/styles/_shell.scss).
@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Logo, Icon, InitialsPipe],
  templateUrl: './admin-layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'sidebar.mobileOpen.set(false)' },
})
export class AdminLayout {
  protected readonly auth = inject(AuthService);
  protected readonly membership = inject(MembershipService);
  protected readonly messaging = inject(MessagingService);
  private readonly router = inject(Router);
  protected readonly sidebar = inject(SidebarState);
  protected readonly roles = ROLE_LABELS;

  private readonly allNav = [
    { label: 'Tableau de bord', link: '/admin', icon: 'chart', exact: true },
    {
      label: "Demandes d'adhésion",
      link: '/admin/demandes',
      icon: 'mail',
      badge: () => this.membership.pendingCount(),
    },
    { label: 'Membres', link: '/admin/membres', icon: 'users' },
    { label: 'Cotisations', link: '/admin/cotisations', icon: 'card' },
    { label: 'Événements', link: '/admin/evenements', icon: 'calendar' },
    { label: 'Contenus du site', link: '/admin/contenus', icon: 'edit' },
    { label: 'Partenaires', link: '/admin/partenaires', icon: 'handshake' },
    { label: 'Apparence du site', link: '/admin/apparence', icon: 'image' },
    {
      label: 'Salon du bureau',
      link: '/admin/salon',
      icon: 'chat',
      badge: () => this.messaging.salonUnread(),
    },
    {
      label: 'Support',
      link: '/admin/support',
      icon: 'reply',
      badge: () => this.messaging.supportInbox(),
    },
    { label: 'Audit', link: '/admin/audit', icon: 'shield' },
    { label: 'Rôles et accès', link: '/admin/roles', icon: 'key' },
    { label: 'Mon compte', link: '/admin/mon-compte', icon: 'user' },
  ];

  /** Chaque rôle ne voit que ses rubriques (voir core/models/access.ts). */
  protected readonly nav = computed(() => {
    const role = this.auth.user()?.role;
    return this.allNav.filter((i) => peutVoir(role, i.link.replace(/^\/admin\/?/, '')));
  });

  constructor() {
    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.sidebar.mobileOpen.set(false));
  }

  private readonly confirm = inject(ConfirmService);

  async logout() {
    const ok = await this.confirm.ask({
      title: 'Se déconnecter ?',
      message: 'Vous devrez saisir à nouveau votre mot de passe pour revenir.',
      confirmLabel: 'Se déconnecter',
      cancelLabel: 'Rester connecté',
      icon: 'logout',
    });
    if (!ok) return;
    this.auth.logout();
    this.router.navigateByUrl('/connexion');
  }
}
