import { MessagingService } from '../../core/services/messaging.service';
import { NotificationItem } from '../../core/models';
import { notifKind } from '../../shared/notification-kinds';
import { NotifToasts } from '../../shared/components/notif-toasts';
import { AgoPipe } from '../../features/member/components/ago.pipe';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { CATEGORY_LABELS, FEE_LABELS } from '../../core/models/labels';
import { AuthService } from '../../core/services/auth.service';
import { CommissionSpaceService } from '../../core/services/commission-space.service';
import { injectCurrentMember } from '../../core/services/current-member';
import { NotificationsService } from '../../core/services/notifications.service';
import { ConfirmService, Icon, Logo } from '../../shared/components';
import { CommandPalette } from '../../features/member/components/command-palette';
import { MemberAvatar } from '../../features/member/components/member-avatar';
import { SidebarState } from '../shell/sidebar-state';

interface NavItem {
  label: string;
  link: string;
  icon: string;
  exact?: boolean;
  badge?: () => number;
}

// Espace membre : barre latérale verte et or avec la carte du membre, barre du haut
// avec recherche rapide (Ctrl+K) et notifications. Styles : src/styles/_shell.scss et _member.scss.
@Component({
  selector: 'app-member-layout',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    Logo,
    Icon,
    MemberAvatar,
    CommandPalette,
    AgoPipe,
    NotifToasts,
  ],
  templateUrl: './member-layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'sidebar.mobileOpen.set(false); bellOpen.set(false)' },
})
export class MemberLayout {
  protected readonly auth = inject(AuthService);
  protected readonly notifications = inject(NotificationsService);
  protected readonly messaging = inject(MessagingService);
  private readonly space = inject(CommissionSpaceService);
  private readonly router = inject(Router);
  protected readonly sidebar = inject(SidebarState);
  protected readonly member = injectCurrentMember();
  protected readonly categories = CATEGORY_LABELS;
  protected readonly fees = FEE_LABELS;

  protected readonly paletteOpen = signal(false);
  protected readonly bellOpen = signal(false);
  /** Cloche : toutes les notifications ou seulement les non lues. */
  protected readonly bellUnread = signal(false);
  protected readonly bellItems = computed(() =>
    this.notifications
      .items()
      .filter((n) => !this.bellUnread() || !n.read)
      .slice(0, 6),
  );
  protected readonly kind = (n: NotificationItem) => notifKind(n.type);

  /** Clic sur une notification : marquée comme lue, puis on ouvre la page concernée. */
  protected openNotification(n: NotificationItem) {
    this.notifications.markRead(n.id);
    this.bellOpen.set(false);
    if (n.link) this.router.navigateByUrl(n.link);
  }
  protected readonly isMac =
    typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

  protected readonly unreadCommissions = computed(() => this.space.unreadFor(this.member().poles));

  protected readonly groups: { title: string; items: NavItem[] }[] = [
    {
      title: 'Mon espace',
      items: [
        { label: 'Tableau de bord', link: '/espace-membre', icon: 'home', exact: true },
        { label: 'Mon profil', link: '/espace-membre/profil', icon: 'user' },
        { label: 'Ma carte de membre', link: '/espace-membre/carte', icon: 'qr' },
        {
          label: 'Notifications',
          link: '/espace-membre/notifications',
          icon: 'bell',
          badge: () => this.notifications.unread(),
        },
        {
          label: 'Support',
          link: '/espace-membre/support',
          icon: 'chat',
          badge: () => this.messaging.mySupportUnread(),
        },
        { label: 'Cotisation', link: '/espace-membre/cotisation', icon: 'card' },
      ],
    },
    {
      title: 'Le réseau',
      items: [
        {
          label: 'Mes commissions',
          link: '/espace-membre/commissions',
          icon: 'layers',
          badge: () => this.unreadCommissions(),
        },
        { label: 'Annuaire des membres', link: '/espace-membre/annuaire', icon: 'users' },
        { label: 'Documents réservés', link: '/espace-membre/documents', icon: 'folder' },
        { label: 'Mes événements', link: '/espace-membre/evenements', icon: 'calendar' },
      ],
    },
  ];

  constructor() {
    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.sidebar.mobileOpen.set(false);
        this.bellOpen.set(false);
      });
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
