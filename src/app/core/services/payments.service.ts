import { Injectable, inject, signal } from '@angular/core';
import { PAYMENTS } from '../data/requests.data';
import { Payment } from '../models';
import { AuditService } from './audit.service';
import { mockResponse } from './mock-api';

export const PAYMENT_METHODS = [
  { id: 'Mobile money', label: 'Mobile money', hint: 'Orange Money, MTN MoMo, Wave, M-Pesa' },
  { id: 'Carte bancaire', label: 'Carte bancaire', hint: 'Visa, Mastercard' },
  { id: 'Virement', label: 'Virement bancaire', hint: 'Reçu envoyé après réception' },
] as const;

// Cotisations. Le paiement réel passera par un prestataire (agrégateur mobile money ou banque).
@Injectable({ providedIn: 'root' })
export class PaymentsService {
  private readonly audit = inject(AuditService);
  private readonly store = signal<Payment[]>(structuredClone(PAYMENTS));
  readonly payments = this.store.asReadonly();

  forMember(memberId: string): Payment[] {
    return this.store().filter((p) => p.memberId === memberId);
  }

  pay(memberId: string, memberName: string, method: Payment['method']) {
    const payment: Payment = {
      id: 'p' + (this.store().length + 1),
      memberId,
      memberName,
      year: 2027,
      amount: '[MONTANT]',
      method,
      date: new Date().toISOString().slice(0, 10),
      status: method === 'Virement' ? 'en-attente' : 'payee',
    };
    this.store.update((list) => [payment, ...list]);
    this.audit.record('paiement', `Paiement par ${method.toLowerCase()}`, `Cotisation ${payment.year}, ${memberName}`);
    return mockResponse(payment, 800, 'POST /api/payments');
  }

  sendReminder(memberIds: string[]) {
    this.audit.record('paiement', 'Relances envoyées', `${memberIds.length} membre(s)`);
    return mockResponse({ sent: memberIds.length }, 400, 'POST /api/payments/reminders');
  }
}
