import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { NotificationItem } from '../../../../core/models';
import { NotificationsService } from '../../../../core/services/notifications.service';
import { Icon } from '../../../../shared/components';
import { notifKind } from '../../../../shared/notification-kinds';
import { AgoPipe } from '../../components/ago.pipe';

type Filter = 'toutes' | 'non-lues' | string;

const PAGE = 15;

// Toutes les notifications : filtres par type, regroupées par jour, un clic ouvre la page concernée.
@Component({
  selector: 'app-notifications-page',
  imports: [Icon, AgoPipe],
  template: `
    <header class="m-head">
      <div>
        <h1>Notifications</h1>
        <p>
          @if (service.unread()) {
            {{ service.unread() }} non lue{{ service.unread() > 1 ? 's' : '' }} sur
            {{ service.items().length }}
          } @else {
            Vous êtes à jour.
          }
        </p>
      </div>
      <button
        class="btn btn--outline btn--sm"
        type="button"
        (click)="service.markAllRead()"
        [disabled]="!service.unread()"
      >
        <app-icon name="check" [size]="16" />Tout marquer comme lu
      </button>
    </header>

    <div class="nf-filters" role="tablist">
      @for (f of filters(); track f.id) {
        <button
          type="button"
          role="tab"
          [class.is-on]="filter() === f.id"
          [attr.aria-selected]="filter() === f.id"
          (click)="choose(f.id)"
        >
          {{ f.label }}
          @if (f.count) {
            <span>{{ f.count }}</span>
          }
        </button>
      }
    </div>

    <div class="m-card nf">
      @for (g of groups(); track g.label) {
        <section class="nf-group">
          <h2>{{ g.label }}</h2>
          <ul>
            @for (n of g.items; track n.id) {
              <li>
                <button
                  type="button"
                  class="nt-row nf-row"
                  [class.is-unread]="!n.read"
                  (click)="open(n)"
                >
                  <span class="nt-ico" [attr.data-tone]="kind(n).tone"
                    ><app-icon [name]="kind(n).icon" [size]="18"
                  /></span>
                  <span class="nt-row__text">
                    <span>{{ n.text }}</span>
                    <small>{{ n.date | ago }} · {{ kind(n).label }}</small>
                  </span>
                  @if (!n.read) {
                    <span class="nt-row__dot" aria-label="Non lue"></span>
                  }
                  @if (n.link) {
                    <app-icon class="nf-go" name="arrow" [size]="16" />
                  }
                </button>
              </li>
            }
          </ul>
        </section>
      } @empty {
        <div class="nf-empty">
          <span class="nf-empty__ico"><app-icon name="bell" [size]="28" /></span>
          <h3>{{ filter() === 'non-lues' ? 'Tout est lu' : 'Rien ici pour le moment' }}</h3>
          <p>
            Les nouvelles actualités, événements, documents et messages de vos commissions
            apparaîtront ici.
          </p>
        </div>
      }

      @if (filtered().length > shown()) {
        <button type="button" class="nf-more" (click)="shown.set(shown() + ${PAGE})">
          Afficher plus
        </button>
      }
    </div>
  `,
  styles: `
    .nf-filters {
      display: flex;
      gap: 8px;
      margin-bottom: 16px;
      overflow-x: auto;
      scrollbar-width: none;
      padding-bottom: 2px;
      &::-webkit-scrollbar {
        display: none;
      }
      button {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        flex: none;
        padding: 8px 16px;
        border: 1.5px solid var(--line);
        border-radius: 999px;
        background: var(--white);
        font: inherit;
        font-size: 0.88rem;
        font-weight: 600;
        color: var(--muted);
        cursor: pointer;
        span {
          padding: 1px 7px;
          border-radius: 999px;
          background: var(--laurel);
          color: var(--forest-deep);
          font-size: 0.72rem;
        }
        &:hover {
          border-color: var(--forest-line);
        }
        &.is-on {
          border-color: var(--forest);
          background: var(--forest);
          color: var(--white);
        }
      }
    }
    .nf {
      padding: 8px;
      @media (min-width: 600px) {
        padding: 12px 16px;
      }
    }
    .nf-group {
      h2 {
        margin: 14px 10px 6px;
        font-family: var(--font-text);
        font-size: 0.75rem;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--muted-light);
      }
      ul {
        margin: 0;
        padding: 0;
        list-style: none;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
    }
    .nf-row {
      padding: 14px 12px;
      .nt-row__text > span {
        font-size: 0.95rem;
      }
    }
    .nf-go {
      flex: none;
      margin-top: 10px;
      color: var(--muted-light);
      transition: transform 0.2s;
    }
    .nf-row:hover .nf-go {
      transform: translateX(3px);
      color: var(--forest);
    }
    .nf-empty {
      padding: 48px 16px;
      text-align: center;
      h3 {
        margin: 14px 0 6px;
      }
      p {
        max-width: 380px;
        margin: 0 auto;
        color: var(--muted);
      }
      &__ico {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 64px;
        height: 64px;
        border-radius: 50%;
        background: var(--laurel-soft);
        color: var(--forest);
      }
    }
    .nf-more {
      display: block;
      width: 100%;
      margin-top: 10px;
      padding: 12px;
      border: 0;
      border-radius: 14px;
      background: var(--cream);
      font: inherit;
      font-weight: 600;
      color: var(--forest);
      cursor: pointer;
      &:hover {
        background: var(--line);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationsPage {
  protected readonly service = inject(NotificationsService);
  private readonly router = inject(Router);
  protected readonly filter = signal<Filter>('toutes');
  protected readonly shown = signal(PAGE);
  protected readonly kind = (n: NotificationItem) => notifKind(n.type);

  /** Filtres : Toutes, Non lues, puis un par famille présente dans la liste. */
  protected readonly filters = computed(() => {
    const items = this.service.items();
    const families = new Map<string, number>();
    for (const n of items) {
      const label = notifKind(n.type).label;
      families.set(label, (families.get(label) ?? 0) + (n.read ? 0 : 1));
    }
    return [
      { id: 'toutes', label: 'Toutes', count: 0 },
      { id: 'non-lues', label: 'Non lues', count: this.service.unread() },
      ...[...families.entries()].map(([label, unread]) => ({ id: label, label, count: unread })),
    ];
  });

  protected readonly filtered = computed(() => {
    const f = this.filter();
    return this.service
      .items()
      .filter((n) =>
        f === 'toutes' ? true : f === 'non-lues' ? !n.read : notifKind(n.type).label === f,
      );
  });

  /** Regroupées : Aujourd'hui, Hier, Cette semaine, Plus ancien. */
  protected readonly groups = computed(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const day = 86_400_000;
    const buckets: { label: string; items: NotificationItem[] }[] = [
      { label: "Aujourd'hui", items: [] },
      { label: 'Hier', items: [] },
      { label: 'Cette semaine', items: [] },
      { label: 'Plus ancien', items: [] },
    ];
    for (const n of this.filtered().slice(0, this.shown())) {
      const t = new Date(n.date).getTime();
      const i =
        t >= today.getTime()
          ? 0
          : t >= today.getTime() - day
            ? 1
            : t >= today.getTime() - 6 * day
              ? 2
              : 3;
      buckets[i].items.push(n);
    }
    return buckets.filter((b) => b.items.length);
  });

  protected choose(f: Filter) {
    this.filter.set(f);
    this.shown.set(PAGE);
  }

  protected open(n: NotificationItem) {
    this.service.markRead(n.id);
    if (n.link) this.router.navigateByUrl(n.link);
  }
}
