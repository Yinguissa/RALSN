import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FEE_LABELS } from '../../../../core/models/labels';
import { MembersService } from '../../../../core/services/members.service';
import { PaymentsService } from '../../../../core/services/payments.service';
import { Pagination } from '../../../../shared/components';
import { Pager } from '../../../../shared/utils';
import { errorMessage } from '../../../../core/services/api';

@Component({
  selector: 'app-contributions-page',
  imports: [DatePipe, Pagination],
  templateUrl: './contributions.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContributionsPage {
  private readonly paymentsService = inject(PaymentsService);
  private readonly membersService = inject(MembersService);
  private readonly members = this.membersService.members;
  protected readonly payments = this.paymentsService.payments;
  protected readonly fees = FEE_LABELS;
  protected readonly notice = signal('');

  protected readonly unpaid = computed(() => this.members().filter((m) => m.feeStatus !== 'a-jour'));
  protected readonly unpaidPager = new Pager(this.unpaid, 6);
  protected readonly paymentsPager = new Pager(this.payments, 6);
  protected readonly stats = computed(() => {
    const list = this.members();
    const paid = list.filter((m) => m.feeStatus === 'a-jour').length;
    return { paid, unpaid: list.length - paid, pending: this.payments().filter((p) => p.status === 'en-attente').length };
  });

  remind(ids: string[]) {
    this.paymentsService.sendReminder(ids).subscribe({
      next: (r) => this.notice.set(`${r.sent} relance(s) envoyée(s) par e-mail.`),
      error: (e) => this.notice.set(errorMessage(e)),
    });
  }

  confirm(id: string) {
    this.paymentsService.confirm(id).subscribe({
      next: (p) => {
        this.membersService.reload();
        this.notice.set(`Paiement de ${p.memberName} confirmé. Le reçu part par e-mail.`);
      },
      error: (e) => this.notice.set(errorMessage(e)),
    });
  }
}
