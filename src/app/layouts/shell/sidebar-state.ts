import { Injectable, effect, signal } from '@angular/core';

const STORAGE_KEY = 'ralsn.sidebar.collapsed';

// État de la barre latérale (espace membre et back-office) : repliée ou non sur grand écran,
// ouverte ou non sur mobile. Le choix « repliée » est gardé dans le navigateur.
@Injectable({ providedIn: 'root' })
export class SidebarState {
  readonly collapsed = signal(localStorage.getItem(STORAGE_KEY) === '1');
  readonly mobileOpen = signal(false);

  constructor() {
    effect(() => localStorage.setItem(STORAGE_KEY, this.collapsed() ? '1' : '0'));
    effect(() => document.body.classList.toggle('no-scroll', this.mobileOpen()));
  }

  toggleCollapsed(): void {
    this.collapsed.update((v) => !v);
  }
}
