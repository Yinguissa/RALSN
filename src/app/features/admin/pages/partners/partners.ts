import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ContentService } from '../../../../core/services/content.service';
import { Icon } from '../../../../shared/components';

@Component({
  selector: 'app-admin-partners-page',
  imports: [Icon],
  template: `
    <header class="bo-page-head">
      <div>
        <h1>Partenaires</h1>
        <p>Partenaires affichés sur le site et demandes reçues.</p>
      </div>
      <button class="btn btn--dark btn--sm" type="button"><app-icon name="plus" [size]="16" />Ajouter un partenaire</button>
    </header>

    <div class="bo-grid bo-grid--2">
      <div class="bo-card">
        <h3 style="font-size: 1.05rem">Partenaires publiés</h3>
        <ul class="list">
          @for (p of partners(); track p.name) {
            <li>
              <div class="list-body"><strong>{{ p.name }}</strong><span>{{ p.tier }}</span></div>
              <button class="link" type="button">Modifier</button>
            </li>
          }
        </ul>
      </div>
      <div class="bo-card">
        <h3 style="font-size: 1.05rem">Demandes reçues</h3>
        <ul class="list">
          @for (r of requests(); track r.org; let i = $index) {
            <li>
              <div class="list-body"><strong>{{ r.org }}</strong><span>Formule {{ r.tier }}, {{ r.date }}</span></div>
              @if (r.done) {
                <span class="tag tag--green">Contacté</span>
              } @else {
                <button class="btn btn--outline btn--sm" type="button" (click)="contact(i)">Marquer contacté</button>
              }
            </li>
          }
        </ul>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminPartnersPage {
  protected readonly partners = toSignal(inject(ContentService).partners(), { initialValue: [] });
  protected readonly requests = signal([
    { org: 'Fondation [NOM]', tier: 'Or', date: '3 déc.', done: false },
    { org: 'Opérateur télécom [NOM]', tier: 'Argent', date: '28 nov.', done: false },
    { org: 'Cabinet [NOM]', tier: 'Bronze', date: '21 nov.', done: true },
  ]);

  contact(i: number) {
    this.requests.update((list) => list.map((r, idx) => (idx === i ? { ...r, done: true } : r)));
  }
}
