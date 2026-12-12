import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Payment } from '../../../../core/models';
import { CATEGORY_LABELS, FEE_LABELS } from '../../../../core/models/labels';
import { injectCurrentMember } from '../../../../core/services/current-member';
import { MembersService } from '../../../../core/services/members.service';
import { PAYMENT_METHODS, PaymentsService } from '../../../../core/services/payments.service';
import { Icon } from '../../../../shared/components';
import { errorMessage } from '../../../../core/services/api';

// Cotisation annuelle : statut, paiement et reçus.
@Component({
  selector: 'app-contribution-page',
  imports: [DatePipe, Icon],
  templateUrl: './contribution.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContributionPage {
  private readonly payments = inject(PaymentsService);
  private readonly members = inject(MembersService);
  protected readonly member = injectCurrentMember();
  protected readonly methods = PAYMENT_METHODS;
  protected readonly categories = CATEGORY_LABELS;
  protected readonly fees = FEE_LABELS;

  protected readonly method = signal<Payment['method']>('Mobile money');
  protected readonly phone = signal('');
  protected readonly paying = signal(false);
  protected readonly message = signal('');

  protected readonly history = computed(() => {
    this.payments.payments();
    return this.payments.forMember(this.member().id);
  });
  protected readonly paid2027 = computed(() => this.history().some((p) => p.year === 2027 && p.status === 'payee'));
  protected readonly pending2027 = computed(() => this.history().some((p) => p.year === 2027 && p.status === 'en-attente'));

  pay() {
    const m = this.member();
    this.paying.set(true);
    this.payments.pay(m.id, `${m.firstName} ${m.lastName}`, this.method()).subscribe({
      next: (p) => {
        this.paying.set(false);
        this.members.reload();
        this.message.set(
          p.status === 'payee'
            ? 'Paiement reçu. Votre reçu est disponible ci-dessous.'
            : 'Paiement enregistré. Votre cotisation sera validée à réception des fonds.',
        );
      },
      error: (e) => {
        this.paying.set(false);
        this.message.set(errorMessage(e));
      },
    });
  }
}
