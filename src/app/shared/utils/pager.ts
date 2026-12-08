import { Signal, computed, linkedSignal } from '@angular/core';

// Découpe une liste en pages. À utiliser avec <app-pagination [pager]="..." />.
//
//   protected readonly pager = new Pager(this.results, 10);
//   @for (m of pager.items(); track m.id) { ... }
//
// La page revient à 1 quand le nombre de résultats change (nouvelle recherche, nouveau filtre).
export class Pager<T> {
  readonly page;
  readonly total = computed(() => this.source().length);
  readonly pageCount = computed(() => Math.max(1, Math.ceil(this.total() / this.size)));
  /** Page affichée, toujours dans les bornes même si la liste rétrécit. */
  readonly current = computed(() => Math.min(this.page(), this.pageCount()));
  readonly items = computed(() => {
    const start = (this.current() - 1) * this.size;
    return this.source().slice(start, start + this.size);
  });
  readonly from = computed(() => (this.total() ? (this.current() - 1) * this.size + 1 : 0));
  readonly to = computed(() => Math.min(this.current() * this.size, this.total()));

  constructor(
    private readonly source: Signal<T[]>,
    readonly size = 10,
  ) {
    this.page = linkedSignal({ source: this.total, computation: () => 1 });
  }

  go(page: number): void {
    this.page.set(Math.min(Math.max(1, page), this.pageCount()));
  }
}
