import { NotificationsService } from '../../core/services/notifications.service';
import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { PUBLIC_NAV } from '../../core/config/navigation';
import { SITE } from '../../core/config/site.config';
import { AuthService } from '../../core/services/auth.service';
import { ContentService } from '../../core/services/content.service';
import { I18nService, TranslatePipe } from '../../core/i18n';
import { AppearanceService } from '../../core/services/appearance.service';
import { Assistant, Icon, LangSwitch, Logo } from '../../shared/components';
import { CountUp, Reveal } from '../../shared/directives';

const ANNOUNCE_KEY = 'ralsn.announce.closed';


// Gabarit du site public : bandeau, en-tête, contenu, pied de page.
@Component({
  selector: 'app-public-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Logo, Icon, Assistant, LangSwitch, CountUp, Reveal, TranslatePipe],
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
  /** Pastille sur « Mon espace » quand un membre connecté a des notifications non lues. */
  protected readonly notifications = inject(NotificationsService);
  protected readonly i18n = inject(I18nService);
  /** Réglages du back-office (Apparence) : textes, options affichées, couleurs. */
  protected readonly look = inject(AppearanceService).settings;
  protected readonly figures = toSignal(inject(ContentService).keyFigures());
  protected readonly year = new Date().getFullYear();

  protected readonly menuOpen = signal(false);
  /** Vrai dès que la page a défilé : l'en-tête se resserre et prend une ombre. */
  protected readonly scrolled = signal(false);
  /** Avancement de la lecture, de 0 à 1 : fine barre dorée sous l'en-tête. */
  protected readonly progress = signal(0);
  protected readonly announceClosed = signal(sessionStorage.getItem(ANNOUNCE_KEY) === '1');

  protected readonly nav = computed(() =>
    PUBLIC_NAV.filter((item) => !this.look().header.hiddenLinks.includes(item.link)),
  );

  /** Coordonnées réglées dans Apparence, dans la langue du visiteur. */
  protected readonly contact = computed(() => {
    const c = this.look().contact;
    const en = this.i18n.lang() === 'en';
    return { email: c.email.trim(), phone: c.phone.trim(), tel: c.phone.replace(/[^\d+]/g, ''), address: ((en && c.address.en.trim()) || c.address.fr).trim() };
  });

  protected readonly socials = computed(() => {
    const s = this.look().footer.socials;
    return [
      { label: 'LinkedIn', href: s.linkedin },
      { label: 'X', href: s.x },
      { label: 'YouTube', href: s.youtube },
    ].filter((item) => item.href.trim());
  });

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
