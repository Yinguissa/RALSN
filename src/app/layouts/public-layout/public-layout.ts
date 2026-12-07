import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SITE } from '../../core/config/site.config';
import { AuthService } from '../../core/services/auth.service';
import { Icon, Logo } from '../../shared/components';

// Gabarit du site public : bandeau, en-tête, contenu, pied de page.
@Component({
  selector: 'app-public-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Logo, Icon],
  templateUrl: './public-layout.html',
  styleUrl: './public-layout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicLayout {
  protected readonly site = SITE;
  protected readonly auth = inject(AuthService);
  protected readonly menuOpen = signal(false);
  protected readonly year = new Date().getFullYear();

  protected readonly nav = [
    { label: 'Le réseau', link: '/le-reseau' },
    { label: 'Pôles', link: '/poles' },
    { label: 'Événements', link: '/evenements' },
    { label: 'Ressources', link: '/ressources' },
    { label: 'Actualités', link: '/actualites' },
    { label: 'Partenaires', link: '/partenaires' },
  ];

  constructor() {
    inject(Router)
      .events.pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.menuOpen.set(false));
  }
}
