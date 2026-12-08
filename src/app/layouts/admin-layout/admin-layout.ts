import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { ROLE_LABELS } from '../../core/models/labels';
import { AuthService } from '../../core/services/auth.service';
import { MembershipService } from '../../core/services/membership.service';
import { Icon, Logo } from '../../shared/components';
import { InitialsPipe } from '../../shared/pipes/initials.pipe';

// Gabarit du back-office : barre latérale blanche, accent or.
@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Logo, Icon, InitialsPipe],
  templateUrl: './admin-layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminLayout {
  protected readonly auth = inject(AuthService);
  protected readonly membership = inject(MembershipService);
  private readonly router = inject(Router);
  protected readonly open = signal(false);
  protected readonly roles = ROLE_LABELS;

  private readonly allNav = [
    { label: 'Tableau de bord', link: '/admin', icon: 'chart', exact: true },
    { label: "Demandes d'adhésion", link: '/admin/demandes', icon: 'mail', badge: true },
    { label: 'Membres', link: '/admin/membres', icon: 'users' },
    { label: 'Cotisations', link: '/admin/cotisations', icon: 'card' },
    { label: 'Événements', link: '/admin/evenements', icon: 'calendar' },
    { label: 'Contenus du site', link: '/admin/contenus', icon: 'edit' },
    { label: 'Partenaires', link: '/admin/partenaires', icon: 'handshake' },
    { label: 'Apparence du site', link: '/admin/apparence', icon: 'image' },
    { label: 'Audit', link: '/admin/audit', icon: 'shield', auditor: true },
    { label: 'Rôles et accès', link: '/admin/roles', icon: 'key' },
  ];

  /** L'auditeur ne voit que le tableau de bord et l'audit. */
  protected readonly nav = computed(() =>
    this.auth.user()?.role === 'auditeur' ? this.allNav.filter((i) => i.exact || i.auditor) : this.allNav,
  );

  constructor() {
    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.open.set(false));
  }

  logout() {
    this.auth.logout();
    this.router.navigateByUrl('/connexion');
  }
}
