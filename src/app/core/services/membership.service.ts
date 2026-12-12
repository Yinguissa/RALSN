import { peutVoir } from '../models/access';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { MembershipRequest, RequestStatus } from '../models';
import { api } from './api';
import { AuthService } from './auth.service';

export type NewRequest = Omit<MembershipRequest, 'reference' | 'submittedAt' | 'status' | 'subRegion'> & { subRegion?: string };

// Demandes d'adhésion : envoi par le visiteur, suivi, décision du bureau.
@Injectable({ providedIn: 'root' })
export class MembershipService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly store = signal<MembershipRequest[]>([]);

  readonly requests = this.store.asReadonly();
  readonly pendingCount = computed(
    () => this.store().filter((r) => ['nouvelle', 'en-examen', 'complement'].includes(r.status)).length,
  );

  constructor() {
    // Le bureau voit les demandes dès sa connexion (badge du menu, tableau de bord).
    effect(() => {
      const role = this.auth.user()?.role;
      untracked(() => {
        if (peutVoir(role, 'demandes') || peutVoir(role, '')) this.reload();
        else this.store.set([]);
      });
    });
  }

  reload() {
    this.http.get<MembershipRequest[]>(api('/admin/membership-requests')).subscribe({
      next: (list) => this.store.set(list),
      error: () => this.store.set([]),
    });
  }

  submit(data: NewRequest): Observable<MembershipRequest> {
    return this.http.post<MembershipRequest>(api('/membership-requests'), data);
  }

  track(reference: string, email: string): Observable<MembershipRequest> {
    const params = new HttpParams().set('reference', reference.trim()).set('email', email.trim());
    return this.http.get<MembershipRequest>(api('/membership-requests/track'), { params });
  }

  decide(reference: string, status: RequestStatus, changes: Partial<MembershipRequest> = {}) {
    return this.http
      .patch<MembershipRequest>(api(`/admin/membership-requests/${reference}`), {
        status,
        messageToApplicant: changes.messageToApplicant,
        internalNote: changes.internalNote,
      })
      .pipe(tap({ next: (r) => this.replace(r), error: () => this.reload() }));
  }

  saveNote(reference: string, internalNote: string) {
    this.store.update((list) => list.map((r) => (r.reference === reference ? { ...r, internalNote } : r)));
    this.http.patch(api(`/admin/membership-requests/${reference}/note`), { internalNote }).subscribe();
  }

  private replace(r: MembershipRequest) {
    this.store.update((list) => list.map((x) => (x.reference === r.reference ? r : x)));
  }
}
