import { DestroyRef, WritableSignal, inject, signal } from '@angular/core';

// Recherche avec un court délai : on attend que la personne ait fini de taper.
// Pendant l'attente, `pending` est vrai : c'est le moment d'afficher un squelette.
// Avec le backend, l'appel à l'API se fera à la place du délai, au même endroit.
//
//   protected readonly search = new Search();
//   <input [value]="search.text()" (input)="search.set($any($event.target).value)" />
//   @if (search.pending()) { <app-skeleton /> } @else { ...résultats filtrés avec search.query()... }
export class Search {
  /** Ce qui est écrit dans le champ. */
  readonly text = signal('');
  /** Recherche appliquée aux résultats. */
  readonly query = signal('');
  readonly pending = signal(false);
  private timer?: ReturnType<typeof setTimeout>;
  private queue: (() => void)[] = [];

  constructor(private readonly delay = 420) {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  set(value: string): void {
    this.text.set(value);
    this.wait(() => this.query.set(value.trim().toLowerCase()));
  }

  /** Pour un filtre (liste déroulante) : (change)="search.filter(region, $event)". Même squelette, plus court. */
  filter<T extends string>(target: WritableSignal<T>, event: Event): void {
    const value = (event.target as HTMLSelectElement).value as T;
    this.wait(() => target.set(value), 260);
  }

  clear(): void {
    clearTimeout(this.timer);
    this.queue = [];
    this.text.set('');
    this.query.set('');
    this.pending.set(false);
  }

  private wait(apply: () => void, delay = this.delay): void {
    clearTimeout(this.timer);
    this.queue.push(apply);
    this.pending.set(true);
    this.timer = setTimeout(() => {
      this.queue.forEach((fn) => fn());
      this.queue = [];
      this.pending.set(false);
    }, delay);
  }
}
