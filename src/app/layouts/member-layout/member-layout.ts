import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { NotificationsService } from '../../core/services/notifications.service';
import { Icon, Logo } from '../../shared/components';
import { InitialsPipe } from '../../shared/pipes/initials.pipe';
import { SidebarState } from '../shell/sidebar-state';

// Gabarit à barre latérale verte et or, repliable (styles dans src/styles/_shell.scss).
@Component({
  selector: 'app-member-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Logo, Icon, InitialsPipe],
  templateUrl: './member-layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'sidebar.mobileOpen.set(false)' },
})
export class MemberLayout {
  protected readonly auth = inject(AuthService);
  protected readonly notifications = inject(NotificationsService);
  private readonly router = inject(Router);
  protected readonly sidebar = inject(SidebarState);

  protected readonly nav = [
    { label: 'Tableau de bord', link: '/espace-membre', icon: 'home', exact: true },
    { label: 'Annuaire', link: '/espace-membre/annuaire', icon: 'users' },
    { label: 'Mes commissions', link: '/espace-membre/poles', icon: 'layers' },
    { label: 'Documents', link: '/espace-membre/documents', icon: 'folder' },
    { label: 'Événements', link: '/espace-membre/evenements', icon: 'calendar' },
    { label: 'Cotisation', link: '/espace-membre/cotisation', icon: 'card' },
    { label: 'Notifications', link: '/espace-membre/notifications', icon: 'bell' },
    { label: 'Mon profil', link: '/espace-membre/profil', icon: 'user' },
  ];

  constructor() {
    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.sidebar.mobileOpen.set(false));
  }

  logout() {
    this.auth.logout();
    this.router.navigateByUrl('/connexion');
  }
}
