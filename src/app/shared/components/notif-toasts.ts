import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { Router } from '@angular/router';
import { NotificationItem } from '../../core/models';
import { NotificationsService } from '../../core/services/notifications.service';
import { notifKind } from '../notification-kinds';
import { Icon } from './icon';

// Fenêtres d'alerte : une nouvelle notification glisse en bas à droite (en haut sur téléphone),
// puis disparaît seule après 8 secondes. Un clic ouvre la page concernée.
@Component({
  selector: 'app-notif-toasts',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="nt-stack" aria-live="polite">
      @for (n of service.toasts(); track n.id) {
        <div class="nt-toast" [attr.data-tone]="kind(n).tone" role="status">
          <button type="button" class="nt-toast__body" (click)="open(n)">
            <span class="nt-ico" [attr.data-tone]="kind(n).tone"
              ><app-icon [name]="kind(n).icon" [size]="18"
            /></span>
            <span class="nt-toast__text">
              <small>Nouvelle notification · {{ kind(n).label }}</small>
              <strong>{{ n.text }}</strong>
            </span>
          </button>
          <button
            type="button"
            class="nt-toast__close"
            (click)="service.dismiss(n.id)"
            aria-label="Fermer"
          >
            <app-icon name="close" [size]="14" />
          </button>
          <span class="nt-toast__bar"></span>
        </div>
      }
    </div>
  `,
  styles: `
    .nt-stack {
      position: fixed;
      z-index: 900;
      right: 20px;
      bottom: 20px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      width: min(380px, calc(100vw - 32px));
      pointer-events: none;
      @media (max-width: 600px) {
        right: 16px;
        left: 16px;
        top: 12px;
        bottom: auto;
        width: auto;
      }
    }
    .nt-toast {
      position: relative;
      overflow: hidden;
      display: flex;
      align-items: flex-start;
      border-radius: 18px;
      background: var(--white);
      border: 1px solid var(--line);
      box-shadow: 0 24px 50px -20px rgba(7, 40, 24, 0.45);
      pointer-events: auto;
      animation: nt-in 0.45s cubic-bezier(0.2, 0.9, 0.3, 1.15);
      @media (max-width: 600px) {
        animation-name: nt-in-top;
      }
    }
    .nt-toast__body {
      flex: 1;
      display: flex;
      gap: 12px;
      align-items: flex-start;
      min-width: 0;
      padding: 14px 6px 16px 14px;
      border: 0;
      background: none;
      font: inherit;
      text-align: left;
      color: var(--ink);
      cursor: pointer;
    }
    .nt-toast__text {
      display: flex;
      flex-direction: column;
      gap: 3px;
      min-width: 0;
      small {
        font-size: 0.72rem;
        font-weight: 700;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--muted-light);
      }
      strong {
        font-size: 0.9rem;
        font-weight: 600;
        line-height: 1.4;
      }
    }
    .nt-toast__close {
      flex: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      margin: 8px 8px 0 0;
      border: 0;
      border-radius: 50%;
      background: none;
      color: var(--muted-light);
      cursor: pointer;
      &:hover {
        background: var(--cream);
        color: var(--ink);
      }
    }
    .nt-toast__bar {
      position: absolute;
      left: 0;
      bottom: 0;
      height: 3px;
      width: 100%;
      background: var(--laurel);
      transform-origin: left;
      animation: nt-bar 8s linear forwards;
    }
    @keyframes nt-in {
      from {
        opacity: 0;
        transform: translateX(40px) scale(0.96);
      }
    }
    @keyframes nt-in-top {
      from {
        opacity: 0;
        transform: translateY(-30px);
      }
    }
    @keyframes nt-bar {
      to {
        transform: scaleX(0);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .nt-toast,
      .nt-toast__bar {
        animation: none;
      }
    }
  `,
})
export class NotifToasts {
  protected readonly service = inject(NotificationsService);
  private readonly router = inject(Router);
  private readonly timers = new Map<string, ReturnType<typeof setTimeout>>();
  protected readonly kind = (n: NotificationItem) => notifKind(n.type);

  constructor() {
    // Chaque alerte se ferme seule au bout de 8 secondes.
    effect(() => {
      for (const n of this.service.toasts()) {
        if (!this.timers.has(n.id)) {
          this.timers.set(
            n.id,
            setTimeout(() => {
              this.service.dismiss(n.id);
              this.timers.delete(n.id);
            }, 8000),
          );
        }
      }
    });
  }

  protected open(n: NotificationItem) {
    this.service.markRead(n.id);
    if (n.link) this.router.navigateByUrl(n.link);
  }
}
