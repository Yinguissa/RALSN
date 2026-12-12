import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ContentService } from '../../../../core/services/content.service';
import { errorMessage } from '../../../../core/services/api';
import { Icon } from '../../../../shared/components';
import { Reveal } from '../../../../shared/directives';
import { TranslatePipe } from '../../../../core/i18n';

@Component({
  selector: 'app-partners-page',
  imports: [ReactiveFormsModule, Icon, Reveal, TranslatePipe],
  templateUrl: './partners.html',
  styleUrl: './partners.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PartnersPage {
  private readonly content = inject(ContentService);
  protected readonly partners = toSignal(this.content.partners(), { initialValue: [] });
  protected readonly sent = signal(false);
  protected readonly sending = signal(false);
  protected readonly error = signal('');

  protected readonly tiers = [
    { name: 'Bronze', price: '[MONTANT] USD / an', items: ['Logo sur le site', 'Invitation à l’assemblée générale', 'Mention dans la lettre trimestrielle'] },
    { name: 'Argent', price: '[MONTANT] USD / an', items: ['Avantages Bronze', 'Prise de parole lors d’un webinaire', 'Stand lors du forum annuel'], featured: true },
    { name: 'Or', price: '[MONTANT] USD / an', items: ['Avantages Argent', 'Partenaire d’une commission', 'Rencontre annuelle avec le bureau'] },
  ];

  protected readonly form = inject(FormBuilder).nonNullable.group({
    organization: ['', Validators.required],
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    tier: ['Argent'],
    message: [''],
  });

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.sending.set(true);
    this.error.set('');
    this.content.sendPartnerRequest(this.form.getRawValue()).subscribe({
      next: () => {
        this.sending.set(false);
        this.sent.set(true);
      },
      error: (e) => {
        this.sending.set(false);
        this.error.set(errorMessage(e));
      },
    });
  }
}
