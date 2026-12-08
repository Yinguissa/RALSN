import { Injectable, inject, signal } from '@angular/core';
import { MEMBERS } from '../data/members.data';
import { Member } from '../models';
import { AuditService } from './audit.service';
import { mockResponse } from './mock-api';

@Injectable({ providedIn: 'root' })
export class MembersService {
  private readonly audit = inject(AuditService);
  private readonly store = signal<Member[]>(structuredClone(MEMBERS));
  readonly members = this.store.asReadonly();

  list() {
    return mockResponse(this.store(), 120, 'GET /api/members');
  }

  byId(id: string): Member | undefined {
    return this.store().find((m) => m.id === id);
  }

  update(id: string, changes: Partial<Member>) {
    this.store.update((list) => list.map((m) => (m.id === id ? { ...m, ...changes } : m)));
    return mockResponse(this.byId(id), 300, 'PATCH /api/members/:id');
  }

  toggleSuspension(id: string) {
    const member = this.byId(id);
    if (member) {
      const suspend = member.status === 'actif';
      this.update(id, { status: suspend ? 'suspendu' : 'actif' });
      this.audit.record('membre', suspend ? 'Membre suspendu' : 'Membre réactivé', `${member.firstName} ${member.lastName}`);
    }
  }

  exportCsv(list: Member[]): string {
    const head = ['Numéro', 'Nom', 'Prénom', 'Fonction', 'Organisation', 'Pays', 'Sous-région', 'E-mail', 'Cotisation'];
    const rows = list.map((m) =>
      [m.number, m.lastName, m.firstName, m.title, m.organization, m.country, m.subRegion, m.email, m.feeStatus]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(';'),
    );
    return 'data:text/csv;charset=utf-8,' + encodeURIComponent([head.join(';'), ...rows].join('\n'));
  }
}
