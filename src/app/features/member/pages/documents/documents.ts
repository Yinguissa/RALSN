import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ContentService } from '../../../../core/services/content.service';
import { Icon, Pagination, Skeleton } from '../../../../shared/components';
import { Pager, Search } from '../../../../shared/utils';

@Component({
  selector: 'app-documents-page',
  imports: [DatePipe, Icon, Pagination, Skeleton],
  template: `
    <header class="bo-page-head">
      <div>
        <h1>Documents</h1>
        <p>Comptes rendus, études et modèles partagés par le bureau et les commissions.</p>
      </div>
    </header>

    <div class="toolbar">
      <label class="search">
        <app-icon name="search" [size]="18" />
        <span class="sr-only">Rechercher</span>
        <input type="search" placeholder="Rechercher un document" [value]="search.text()" (input)="search.set($any($event.target).value)" />
      </label>
      <select [value]="category()" (change)="search.filter(category, $event)" aria-label="Catégorie">
        <option value="">Toutes les catégories</option>
        @for (c of categories; track c) {
          <option [value]="c">{{ c }}</option>
        }
      </select>
    </div>

    <div class="bo-card" #top>
      @if (search.pending()) {
        <app-skeleton [count]="6" />
      } @else {
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr><th>Document</th><th>Catégorie</th><th>Date</th><th>Accès</th><th></th></tr>
          </thead>
          <tbody>
            @for (d of pager.items(); track d.id) {
              <tr>
                <td>
                  <div class="row" style="flex-wrap: nowrap">
                    <span class="file-icon" [class.is-xls]="d.type === 'XLS'" [class.is-doc]="d.type === 'DOC'">{{ d.type }}</span>
                    <span class="strong">{{ d.title }}</span>
                  </div>
                </td>
                <td>{{ d.category }}</td>
                <td>{{ d.date | date: 'd MMM y' }}</td>
                <td><span class="tag" [class.tag--dark]="d.access === 'membres'">{{ d.access === 'membres' ? 'Réservé' : 'Public' }}</span></td>
                <td class="actions">
                  <button class="btn btn--outline btn--sm" type="button"><app-icon name="download" [size]="16" />{{ d.size }}</button>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="5" class="empty">Aucun document trouvé.</td></tr>
            }
          </tbody>
        </table>
      </div>
      <app-pagination [pager]="pager" [anchor]="top" />
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocumentsPage {
  private readonly all = toSignal(inject(ContentService).resources(), { initialValue: [] });
  protected readonly search = new Search();
  protected readonly category = signal('');
  protected readonly categories = ['Statuts', 'Compte rendu', 'Guide', 'Étude', 'Stratégie'];
  protected readonly results = computed(() => {
    const q = this.search.query();
    return this.all().filter(
      (d) => (!q || d.title.toLowerCase().includes(q)) && (!this.category() || d.category === this.category()),
    );
  });
  protected readonly pager = new Pager(this.results, 8);
}
