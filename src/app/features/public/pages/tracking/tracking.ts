import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MembershipRequest } from '../../../../core/models';
import { MembershipService } from '../../../../core/services/membership.service';
import { StatusBadge } from '../../../../shared/components';

// Suivi d'une demande d'adhésion avec le numéro et l'e-mail.
@Component({
  selector: 'app-tracking-page',
  imports: [FormsModule, RouterLink, DatePipe, StatusBadge],
  templateUrl: './tracking.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackingPage {
  private readonly membership = inject(MembershipService);

  /** Numéro de suivi transmis dans l'adresse (?ref=...). */
  readonly ref = input<string>();

  protected reference = '';
  protected email = '';
  protected readonly error = signal('');
  protected readonly request = signal<MembershipRequest | null>(null);

  protected readonly steps = computed(() => {
    const status = this.request()?.status;
    const order = ['nouvelle', 'en-examen', 'validee'];
    const reached = status === 'complement' || status === 'refusee' ? 1 : order.indexOf(status ?? '');
    return [
      { label: 'Demande reçue', state: 'is-done' },
      {
        label: status === 'complement' ? 'Complément demandé' : status === 'refusee' ? 'Demande non retenue' : 'Examen par le bureau',
        state: status === 'refusee' ? 'is-refused' : reached > 1 ? 'is-done' : 'is-current',
      },
      { label: "Accès à l'espace membre", state: reached >= 2 ? 'is-done' : '' },
    ];
  });

  ngOnInit() {
    this.reference = this.ref() ?? '';
  }

  search() {
    this.error.set('');
    this.membership.track(this.reference, this.email).subscribe({
      next: (r) => this.request.set(r),
      error: (e: Error) => {
        this.request.set(null);
        this.error.set(e.message);
      },
    });
  }
}
