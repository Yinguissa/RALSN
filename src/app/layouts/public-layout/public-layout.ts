import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { SITE } from '../../core/config/site.config';
import { AuthService } from '../../core/services/auth.service';
import { ContentService } from '../../core/services/content.service';
import { Icon, Logo } from '../../shared/components';
import { CountUp, Reveal } from '../../shared/directives';

const ANNOUNCE_KEY = 'ralsn.announce.closed';

// Gabarit du site public : bandeau, en-tête, contenu, pied de page.
@Component({
  selector: 'app-public-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Logo, Icon, CountUp, Reveal],
  templateUrl: './public-layout.html',
  styleUrl: './public-layout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:scroll)': 'onScroll()',
    '(document:keydown.escape)': 'menuOpen.set(false)',
  },
})
export class PublicLayout {
  private readonly document = inject(DOCUMENT);

  protected readonly site = SITE;
  protected readonly auth = inject(AuthService);
  protected readonly figures = toSignal(inject(ContentService).keyFigures());
  protected readonly year = new Date().getFullYear();

  protected readonly menuOpen = signal(false);
  /** Vrai dès que la page a défilé : l'en-tête se resserre et prend une ombre. */
  protected readonly scrolled = signal(false);
  /** Avancement de la lecture, de 0 à 1 : fine barre dorée sous l'en-tête. */
  protected readonly progress = signal(0);
  protected readonly announceClosed = signal(sessionStorage.getItem(ANNOUNCE_KEY) === '1');

  protected readonly nav = [
    { label: 'Le réseau', link: '/le-reseau' },
    { label: 'Pôles', link: '/poles' },
    { label: 'Événements', link: '/evenements' },
    { label: 'Ressources', link: '/ressources' },
    { label: 'Actualités', link: '/actualites' },
    { label: 'Partenaires', link: '/partenaires' },
  ];

  protected readonly socials = [
    { label: 'LinkedIn', href: SITE.social.linkedin },
    { label: 'X', href: SITE.social.x },
    { label: 'YouTube', href: SITE.social.youtube },
  ];

  /** Rayons du motif décoratif du pied de page (un trait tous les 7,5 degrés). */
  protected readonly rays = Array.from({ length: 48 }, (_, i) => i * 7.5);

  private ticking = false;

  constructor() {
    inject(Router)
      .events.pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.menuOpen.set(false));

    // Bloque le défilement de la page derrière le menu mobile.
    effect(() => this.document.body.classList.toggle('no-scroll', this.menuOpen()));
  }

  protected onScroll(): void {
    if (this.ticking) return;
    this.ticking = true;
    requestAnimationFrame(() => {
      const root = this.document.documentElement;
      const max = root.scrollHeight - root.clientHeight;
      this.scrolled.set(root.scrollTop > 8);
      this.progress.set(max > 0 ? root.scrollTop / max : 0);
      this.ticking = false;
    });
  }

  protected closeAnnounce(): void {
    this.announceClosed.set(true);
    sessionStorage.setItem(ANNOUNCE_KEY, '1');
  }

  protected backToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
