import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, inject, model, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { ContentService } from '../../../core/services/content.service';
import { MembersService } from '../../../core/services/members.service';
import { Icon } from '../../../shared/components';
import { MemberAvatar } from './member-avatar';

interface Hit {
  group: string;
  label: string;
  hint: string;
  icon?: string;
  link: string;
  query?: Record<string, string>;
  memberId?: string;
}

const PAGES: Hit[] = [
  { group: 'Pages', label: 'Tableau de bord', hint: 'Accueil de l’espace', icon: 'home', link: '/espace-membre' },
  { group: 'Pages', label: 'Mon profil', hint: 'Identité, photo, sécurité', icon: 'user', link: '/espace-membre/profil' },
  { group: 'Pages', label: 'Mes commissions', hint: 'Rejoindre, ouvrir un espace', icon: 'layers', link: '/espace-membre/commissions' },
  { group: 'Pages', label: 'Annuaire des membres', hint: 'Trouver un collègue', icon: 'users', link: '/espace-membre/annuaire' },
  { group: 'Pages', label: 'Documents réservés', hint: 'Comptes rendus, études', icon: 'folder', link: '/espace-membre/documents' },
  { group: 'Pages', label: 'Mes événements', hint: 'Inscriptions et badges', icon: 'calendar', link: '/espace-membre/evenements' },
  { group: 'Pages', label: 'Cotisation', hint: 'Paiement et reçus', icon: 'card', link: '/espace-membre/cotisation' },
  { group: 'Pages', label: 'Notifications', hint: 'Toutes les alertes', icon: 'bell', link: '/espace-membre/notifications' },
];

const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

/** Recherche rapide (Ctrl+K / ⌘K) : pages, membres, documents et commissions. */
@Component({
  selector: 'app-command-palette',
  imports: [Icon, MemberAvatar],
  template: `
    @if (open()) {
      <div class="cp-backdrop" (click)="close()">
        <div class="cp" role="dialog" aria-modal="true" aria-label="Recherche rapide" (click)="$event.stopPropagation()">
          <label class="cp__search">
            <app-icon name="search" [size]="20" />
            <input
              #field
              type="search"
              placeholder="Rechercher un membre, un document, une commission…"
              [value]="query()"
              (input)="query.set($any($event.target).value); active.set(0)"
              (keydown)="onKey($event)"
              aria-controls="cp-results"
            />
            <kbd>Échap</kbd>
          </label>
          <ul class="cp__results" id="cp-results" role="listbox">
            @for (h of hits(); track h.group + h.label; let i = $index) {
              @if (i === 0 || hits()[i - 1].group !== h.group) {
                <li class="cp__group" role="presentation">{{ h.group }}</li>
              }
              <li
                role="option"
                [attr.aria-selected]="i === active()"
                [class.is-active]="i === active()"
                (mouseenter)="active.set(i)"
                (click)="go(h)"
              >
                @if (h.memberId) {
                  <app-member-avatar [member]="memberById(h.memberId)" [size]="32" />
                } @else {
                  <span class="cp__icon"><app-icon [name]="h.icon ?? 'arrow'" [size]="17" /></span>
                }
                <span class="cp__text">
                  <strong>{{ h.label }}</strong>
                  <small>{{ h.hint }}</small>
                </span>
                <app-icon class="cp__go" name="arrow" [size]="16" />
              </li>
            } @empty {
              <li class="cp__empty">Aucun résultat pour « {{ query() }} »</li>
            }
          </ul>
          <footer class="cp__foot">
            <span><kbd>↑</kbd><kbd>↓</kbd> naviguer</span>
            <span><kbd>Entrée</kbd> ouvrir</span>
          </footer>
        </div>
      </div>
    }
  `,
  styles: `
    .cp-backdrop {
      position: fixed;
      inset: 0;
      z-index: 120;
      display: flex;
      justify-content: center;
      align-items: flex-start;
      padding: 12vh 16px 16px;
      background: rgba(7, 40, 24, 0.45);
      backdrop-filter: blur(4px);
      animation: cp-fade 0.15s ease-out;
    }
    @keyframes cp-fade {
      from {
        opacity: 0;
      }
    }
    .cp {
      width: 100%;
      max-width: 620px;
      overflow: hidden;
      border-radius: 20px;
      background: var(--white);
      box-shadow: 0 30px 80px -20px rgba(7, 40, 24, 0.55);
      animation: cp-pop 0.2s var(--ease-out);
    }
    @keyframes cp-pop {
      from {
        transform: translateY(-8px) scale(0.98);
      }
    }
    .cp__search {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 18px;
      border-bottom: 1px solid var(--line);
      color: var(--muted);
      input {
        flex: 1;
        min-width: 0;
        border: 0;
        outline: 0;
        font: inherit;
        font-size: 1.02rem;
        color: var(--ink);
        background: none;
      }
    }
    kbd {
      display: inline-flex;
      align-items: center;
      min-width: 22px;
      height: 22px;
      padding: 0 6px;
      border-radius: 6px;
      border: 1px solid var(--line);
      background: var(--cream);
      font: 600 0.7rem var(--font-text);
      color: var(--muted);
    }
    .cp__results {
      max-height: min(56vh, 460px);
      overflow-y: auto;
      margin: 0;
      padding: 8px;
      list-style: none;
    }
    .cp__group {
      padding: 10px 10px 6px;
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--muted-light);
    }
    li[role='option'] {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 9px 10px;
      border-radius: 12px;
      cursor: pointer;
      &.is-active {
        background: var(--green-soft);
        .cp__go {
          opacity: 1;
          transform: none;
        }
      }
    }
    .cp__icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border-radius: 10px;
      background: var(--cream);
      color: var(--forest);
    }
    .cp__text {
      flex: 1;
      min-width: 0;
      strong,
      small {
        display: block;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }
      strong {
        font-weight: 600;
        font-size: 0.92rem;
      }
      small {
        color: var(--muted);
        font-size: 0.78rem;
      }
    }
    .cp__go {
      color: var(--green-text);
      opacity: 0;
      transform: translateX(-4px);
      transition: 0.15s;
    }
    .cp__empty {
      padding: 28px;
      text-align: center;
      color: var(--muted);
    }
    .cp__foot {
      display: flex;
      gap: 18px;
      padding: 10px 18px;
      border-top: 1px solid var(--line);
      background: var(--cream);
      font-size: 0.75rem;
      color: var(--muted);
      kbd {
        margin-right: 3px;
      }
    }
  `,
  host: { '(document:keydown)': 'onGlobalKey($event)' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommandPalette {
  private readonly router = inject(Router);
  private readonly members = inject(MembersService).members;
  private readonly content = inject(ContentService);
  private readonly poles = toSignal(this.content.poles(), { initialValue: [] });
  private readonly docs = toSignal(this.content.resources(), { initialValue: [] });

  readonly open = model(false);
  protected readonly query = signal('');
  protected readonly active = signal(0);
  private readonly field = viewChild<ElementRef<HTMLInputElement>>('field');

  protected readonly hits = computed<Hit[]>(() => {
    const q = norm(this.query().trim());
    const match = (s: string) => !q || norm(s).includes(q);
    const pages = PAGES.filter((p) => match(p.label + ' ' + p.hint));
    if (!q) return pages;
    const people = this.members()
      .filter((m) => m.status === 'actif' && match(`${m.firstName} ${m.lastName} ${m.organization} ${m.country} ${m.title}`))
      .slice(0, 5)
      .map<Hit>((m) => ({
        group: 'Membres',
        label: `${m.firstName} ${m.lastName}`,
        hint: `${m.title}, ${m.country}`,
        link: '/espace-membre/annuaire',
        query: { membre: m.id },
        memberId: m.id,
      }));
    const commissions = this.poles()
      .filter((p) => match(p.name + ' ' + p.short))
      .map<Hit>((p) => ({ group: 'Commissions', label: p.name, hint: `${this.members().filter((m) => m.status === 'actif' && m.poles.includes(p.slug)).length} membres`, icon: p.icon, link: `/espace-membre/commissions/${p.slug}` }));
    const documents = this.docs()
      .filter((d) => match(d.title + ' ' + d.category))
      .slice(0, 5)
      .map<Hit>((d) => ({ group: 'Documents', label: d.title, hint: `${d.category}, ${d.size}`, icon: 'file', link: '/espace-membre/documents', query: { doc: d.id } }));
    return [...pages, ...commissions, ...people, ...documents];
  });

  constructor() {
    effect(() => {
      if (this.open()) {
        this.query.set('');
        this.active.set(0);
        setTimeout(() => this.field()?.nativeElement.focus());
      }
    });
  }

  memberById(id: string) {
    return this.members().find((m) => m.id === id);
  }

  close() {
    this.open.set(false);
  }

  go(h: Hit) {
    this.close();
    this.router.navigate([h.link], { queryParams: h.query });
  }

  onKey(e: KeyboardEvent) {
    const n = this.hits().length;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      this.active.set((this.active() + 1) % Math.max(n, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      this.active.set((this.active() - 1 + n) % Math.max(n, 1));
    } else if (e.key === 'Enter') {
      const h = this.hits()[this.active()];
      if (h) this.go(h);
    }
  }

  onGlobalKey(e: KeyboardEvent) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      this.open.set(!this.open());
    } else if (e.key === 'Escape' && this.open()) {
      this.close();
    }
  }
}
