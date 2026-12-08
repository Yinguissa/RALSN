import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { REQUESTS } from '../data/requests.data';
import { MembershipRequest, RequestStatus } from '../models';
import { STATUS_LABELS } from '../models/labels';
import { AuditService } from './audit.service';
import { mockError, mockResponse, readStore, writeStore } from './mock-api';

const STORE_KEY = 'ralsn.requests';

export type NewRequest = Omit<MembershipRequest, 'reference' | 'submittedAt' | 'status'>;

// Demandes d'adhésion : envoi par le visiteur, suivi, décision du bureau.
@Injectable({ providedIn: 'root' })
export class MembershipService {
  private readonly audit = inject(AuditService);
  private readonly store = signal<MembershipRequest[]>(readStore(STORE_KEY, REQUESTS));

  readonly requests = this.store.asReadonly();
  readonly pendingCount = computed(
    () => this.store().filter((r) => ['nouvelle', 'en-examen', 'complement'].includes(r.status)).length,
  );

  submit(data: NewRequest): Observable<MembershipRequest> {
    const number = String(143 + this.store().length).padStart(4, '0');
    const request: MembershipRequest = {
      ...data,
      reference: `RL-2026-${number}`,
      submittedAt: new Date().toISOString().slice(0, 10),
      status: 'nouvelle',
    };
    this.save([request, ...this.store()]);
    this.audit.record('adhesion', "Demande d'adhésion envoyée", request.reference, 'ok', { Pays: request.country });
    return mockResponse(request, 500, 'POST /api/membership-requests');
  }

  track(reference: string, email: string): Observable<MembershipRequest> {
    const found = this.store().find(
      (r) =>
        r.reference.toLowerCase() === reference.trim().toLowerCase() &&
        r.email.toLowerCase() === email.trim().toLowerCase(),
    );
    return found
      ? mockResponse(found, 300, 'GET /api/membership-requests/track')
      : mockError('Aucune demande ne correspond à ces informations.', 404, 'GET /api/membership-requests/track');
  }

  decide(reference: string, status: RequestStatus, changes: Partial<MembershipRequest> = {}) {
    const before = this.store().find((r) => r.reference === reference)?.status;
    this.audit.record('adhesion', `Statut changé : ${STATUS_LABELS[status]}`, reference, 'ok', {
      'Ancien statut': before ? STATUS_LABELS[before] : 'Inconnu',
      'Nouveau statut': STATUS_LABELS[status],
    });
    this.save(this.store().map((r) => (r.reference === reference ? { ...r, ...changes, status } : r)));
    return mockResponse({ ok: true }, 300, 'PATCH /api/membership-requests/:ref');
  }

  saveNote(reference: string, internalNote: string) {
    this.save(this.store().map((r) => (r.reference === reference ? { ...r, internalNote } : r)));
  }

  private save(list: MembershipRequest[]) {
    this.store.set(list);
    writeStore(STORE_KEY, list);
  }
}
