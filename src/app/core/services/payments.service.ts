import { HttpClient } from '@angular/common/http';
import { Injectable, effect, inject, signal, untracked } from '@angular/core';
import { tap } from 'rxjs';
import { Payment } from '../models';
import { api } from './api';
import { AuthService } from './auth.service';

export const PAYMENT_METHODS = [
  { id: 'Mobile money', label: 'Mobile money', hint: 'Orange Money, MTN MoMo, Wave, M-Pesa' },
  { id: 'Carte bancaire', label: 'Carte bancaire', hint: 'Visa, Mastercard' },
  { id: 'Virement', label: 'Virement bancaire', hint: 'Reçu envoyé après réception' },
] as const;

// Cotisations : le membre voit ses paiements, le bureau et l'auditeur voient tout.
@Injectable({ providedIn: 'root' })
export class PaymentsService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly store = signal<Payment[]>([]);
  readonly payments = this.store.asReadonly();

  constructor() {
    effect(() => {
      const user = this.auth.user();
      untracked(() => (user ? this.reload() : this.store.set([])));
    });
  }

  reload() {
    this.http.get<Payment[]>(api('/payments')).subscribe({ next: (list) => this.store.set(list), error: () => undefined });
  }

  forMember(memberId: string): Payment[] {
    return this.store().filter((p) => p.memberId === memberId);
  }

  pay(_memberId: string, _memberName: string, method: Payment['method']) {
    return this.http.post<Payment>(api('/payments'), { method }).pipe(tap((p) => this.store.update((list) => [p, ...list])));
  }

  /** Le trésorier confirme un virement reçu. */
  confirm(id: string) {
    return this.http.post<Payment>(api(`/admin/payments/${id}/confirm`), {}).pipe(
      tap((p) => this.store.update((list) => list.map((x) => (x.id === p.id ? p : x)))),
    );
  }

  sendReminder(memberIds: string[]) {
    return this.http.post<{ sent: number }>(api('/admin/payments/reminders'), { memberIds });
  }
}
