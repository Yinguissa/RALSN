import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ContentService } from '../../../../core/services/content.service';
import { Icon } from '../../../../shared/components';

@Component({
  selector: 'app-documents-page',
  imports: [DatePipe, Icon],
  template: `
    <header class="bo-page-head">
      <div>
        <h1>Documents</h1>
        <p>Comptes rendus, études et modèles partagés par le bureau et les pôles.</p>
      </div>
    </header>

    <div class="toolbar">
      <label class="search">
        <app-icon name="search" [size]="18" />
        <span class="sr-only">Rechercher</span>
        <input type="search" placeholder="Rechercher un document" [value]="query()" (input)="query.set($any($event.target).value)" />
      </label>
      <select [value]="category()" (change)="category.set($any($event.target).value)" aria-label="Catégorie">
        <option value="">Toutes les catégories</option>
        @for (c of categories; track c) {
          <option [value]="c">{{ c }}</option>
        }
      </select>
    </div>

    <div class="bo-card">
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr><th>Document</th><th>Catégorie</th><th>Date</th><th>Accès</th><th></th></tr>
          </thead>
          <tbody>
            @for (d of results(); track d.id) {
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
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocumentsPage {
  private readonly all = toSignal(inject(ContentService).resources(), { initialValue: [] });
  protected readonly query = signal('');
  protected readonly category = signal('');
  protected readonly categories = ['Statuts', 'Compte rendu', 'Guide', 'Étude', 'Stratégie'];
  protected readonly results = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.all().filter(
      (d) => (!q || d.title.toLowerCase().includes(q)) && (!this.category() || d.category === this.category()),
    );
  });
}
