import { ConfirmService } from '../../../../shared/components/confirm-dialog';
import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Partner } from '../../../../core/models';
import { AdminContentService, PartnerRequest } from '../../../../core/services/admin-content.service';
import { errorMessage } from '../../../../core/services/api';
import { Icon } from '../../../../shared/components';

@Component({
  selector: 'app-admin-partners-page',
  imports: [Icon, FormsModule, DatePipe],
  template: `
    <header class="bo-page-head">
      <div>
        <h1>Partenaires</h1>
        <p>Partenaires affichés sur le site et demandes reçues.</p>
      </div>
      <button class="btn btn--dark btn--sm" type="button" (click)="startNew()"><app-icon name="plus" [size]="16" />Ajouter un partenaire</button>
    </header>

    @if (notice()) {
      <div class="alert" role="status" style="margin-bottom: 16px">{{ notice() }}</div>
    }

    @if (editing()) {
      <form class="bo-card" style="margin-bottom: 16px; max-width: 640px" (ngSubmit)="save()">
        <h3 style="font-size: 1.05rem">{{ editId ? 'Modifier le partenaire' : 'Nouveau partenaire' }}</h3>
        <div class="field"><label for="p-name">Nom</label><input id="p-name" name="name" [(ngModel)]="draft.name" maxlength="150" /></div>
        <div class="field-row">
          <div class="field">
            <label for="p-tier">Formule</label>
            <select id="p-tier" name="tier" [(ngModel)]="draft.tier">
              <option>Institutionnel</option><option>Or</option><option>Argent</option><option>Bronze</option>
            </select>
          </div>
          <div class="field"><label for="p-url">Site web</label><input id="p-url" name="url" [(ngModel)]="draft.url" placeholder="https://" /></div>
        </div>
        <div class="field">
          <label for="p-logo">Logo (PNG ou JPEG)</label>
          <input id="p-logo" type="file" accept="image/png,image/jpeg" (change)="logo = $any($event.target).files?.[0] ?? null" />
        </div>
        <div class="row">
          <button class="btn btn--primary" type="submit" [disabled]="!draft.name">Enregistrer</button>
          <button class="btn btn--outline" type="button" (click)="editing.set(false)">Annuler</button>
        </div>
      </form>
    }

    <div class="bo-grid bo-grid--2">
      <div class="bo-card">
        <h3 style="font-size: 1.05rem">Partenaires publiés</h3>
        <ul class="list">
          @for (p of partners(); track p.id) {
            <li>
              @if (p.logo) {
                <img [src]="p.logo" alt="" style="width: 44px; height: 44px; object-fit: contain; border-radius: 8px; background: #fff" />
              }
              <div class="list-body"><strong>{{ p.name }}</strong><span>{{ p.tier }}</span></div>
              <button class="link" type="button" (click)="edit(p)">Modifier</button>
              <button class="link" type="button" (click)="remove(p)">Retirer</button>
            </li>
          } @empty {
            <li class="small muted">Aucun partenaire.</li>
          }
        </ul>
      </div>
      <div class="bo-card">
        <h3 style="font-size: 1.05rem">Demandes reçues</h3>
        <ul class="list">
          @for (r of requests(); track r.id) {
            <li>
              <div class="list-body">
                <strong>{{ r.organization }}</strong>
                <span>Formule {{ r.tier }}, {{ r.date | date: 'd MMM' }} · {{ r.name }}, <a class="link" [href]="'mailto:' + r.email">{{ r.email }}</a></span>
              </div>
              @if (r.status !== 'NOUVELLE') {
                <span class="tag tag--green">Contacté</span>
              } @else {
                <button class="btn btn--outline btn--sm" type="button" (click)="contact(r)">Marquer contacté</button>
              }
            </li>
          } @empty {
            <li class="small muted">Aucune demande pour le moment.</li>
          }
        </ul>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminPartnersPage {
  private readonly dlg = inject(ConfirmService);
  private readonly admin = inject(AdminContentService);
  protected readonly partners = signal<Partner[]>([]);
  protected readonly requests = signal<PartnerRequest[]>([]);
  protected readonly editing = signal(false);
  protected readonly notice = signal('');
  protected draft = { name: '', tier: 'Institutionnel', url: '' };
  protected editId: string | undefined;
  protected logo: File | null = null;

  constructor() {
    this.load();
    this.admin.partnerRequests().subscribe((l) => this.requests.set(l));
  }

  private load() {
    this.admin.partners().subscribe((l) => this.partners.set(l));
  }

  startNew() {
    this.draft = { name: '', tier: 'Institutionnel', url: '' };
    this.editId = undefined;
    this.logo = null;
    this.editing.set(true);
  }

  edit(p: Partner) {
    this.draft = { name: p.name, tier: p.tier, url: p.url ?? '' };
    this.editId = p.id;
    this.logo = null;
    this.editing.set(true);
  }

  save() {
    this.admin.savePartner(this.draft, this.editId).subscribe({
      next: (p) => {
        const finish = () => {
          this.editing.set(false);
          this.notice.set('Partenaire enregistré.');
          this.load();
        };
        if (this.logo && p.id) this.admin.partnerLogo(p.id, this.logo).subscribe({ next: finish, error: (e) => this.notice.set(errorMessage(e)) });
        else finish();
      },
      error: (e) => this.notice.set(errorMessage(e)),
    });
  }

  async remove(p: Partner) {
    if (!p.id || !(await this.dlg.ask({ title: `Retirer ${p.name} ?`, message: 'Le partenaire et son logo ne seront plus affichés sur le site.', confirmLabel: 'Retirer', tone: 'danger', icon: 'handshake' }))) return;
    this.admin.removePartner(p.id).subscribe(() => this.load());
  }

  contact(r: PartnerRequest) {
    this.requests.update((list) => list.map((x) => (x.id === r.id ? { ...x, status: 'CONTACTEE' } : x)));
    this.admin.markPartnerRequest(r.id, 'CONTACTEE').subscribe();
  }
}
