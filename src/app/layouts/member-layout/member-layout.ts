import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { NotificationsService } from '../../core/services/notifications.service';
import { Icon, Logo } from '../../shared/components';
import { InitialsPipe } from '../../shared/pipes/initials.pipe';

// Gabarit de l'espace membre : barre latérale bleu nuit, accent vert.
@Component({
  selector: 'app-member-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Logo, Icon, InitialsPipe],
  templateUrl: './member-layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberLayout {
  protected readonly auth = inject(AuthService);
  protected readonly notifications = inject(NotificationsService);
  private readonly router = inject(Router);
  protected readonly open = signal(false);

  protected readonly nav = [
    { label: 'Tableau de bord', link: '/espace-membre', icon: 'home', exact: true },
    { label: 'Annuaire', link: '/espace-membre/annuaire', icon: 'users' },
    { label: 'Mes pôles', link: '/espace-membre/poles', icon: 'layers' },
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
      .subscribe(() => this.open.set(false));
  }

  logout() {
    this.auth.logout();
    this.router.navigateByUrl('/connexion');
  }
}
