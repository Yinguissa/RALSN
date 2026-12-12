import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MembershipRequest } from '../../../../core/models';
import { CATEGORY_LABELS } from '../../../../core/models/labels';
import { ContentService } from '../../../../core/services/content.service';
import { MembershipService } from '../../../../core/services/membership.service';
import { errorMessage } from '../../../../core/services/api';
import { Icon, StatusBadge, Pagination } from '../../../../shared/components';
import { Pager } from '../../../../shared/utils';
import { InitialsPipe } from '../../../../shared/pipes/initials.pipe';

type Tab = 'a-traiter' | 'validee' | 'refusee' | 'toutes';
type Dialog = 'complement' | 'refus' | null;

// Examen des demandes d'adhésion par le bureau.
@Component({
  selector: 'app-requests-page',
  imports: [DatePipe, StatusBadge, Icon, InitialsPipe, Pagination],
  templateUrl: './requests.html',
  styleUrl: './requests.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RequestsPage implements OnInit {
  protected readonly service = inject(MembershipService);
  private readonly poles = toSignal(inject(ContentService).poles(), { initialValue: [] });
  protected readonly categories = CATEGORY_LABELS;

  /** Demande à ouvrir directement (?ref=...). */
  readonly ref = input<string>();

  protected readonly tab = signal<Tab>('a-traiter');
  protected readonly selectedRef = signal('');
  protected readonly dialog = signal<Dialog>(null);
  protected readonly dialogText = signal('');
  protected readonly feedback = signal('');

  protected readonly counts = computed(() => {
    const list = this.service.requests();
    return {
      'a-traiter': this.service.pendingCount(),
      validee: list.filter((r) => r.status === 'validee').length,
      refusee: list.filter((r) => r.status === 'refusee').length,
      toutes: list.length,
    };
  });

  protected readonly tabs: { id: Tab; label: string }[] = [
    { id: 'a-traiter', label: 'À traiter' },
    { id: 'validee', label: 'Validées' },
    { id: 'refusee', label: 'Refusées' },
    { id: 'toutes', label: 'Toutes' },
  ];

  protected readonly list = computed(() =>
    this.service.requests().filter((r) => {
      switch (this.tab()) {
        case 'a-traiter':
          return ['nouvelle', 'en-examen', 'complement'].includes(r.status);
        case 'toutes':
          return true;
        default:
          return r.status === this.tab();
      }
    }),
  );
  protected readonly pager = new Pager(this.list, 8);

  protected readonly selected = computed<MembershipRequest | undefined>(
    () => this.service.requests().find((r) => r.reference === this.selectedRef()) ?? this.list()[0],
  );

  ngOnInit() {
    const ref = this.ref();
    if (ref) {
      this.selectedRef.set(ref);
      const r = this.service.requests().find((x) => x.reference === ref);
      if (r && !['nouvelle', 'en-examen', 'complement'].includes(r.status)) this.tab.set('toutes');
    }
  }

  protected daysAgo(date: string) {
    return Math.floor((Date.now() - new Date(date).getTime()) / 86400000);
  }

  protected poleName(slug: string) {
    return this.poles().find((p) => p.slug === slug)?.short ?? slug;
  }

  select(r: MembershipRequest) {
    this.selectedRef.set(r.reference);
    this.feedback.set('');
    if (r.status === 'nouvelle') {
      this.service.decide(r.reference, 'en-examen').subscribe({ error: () => undefined });
    }
  }

  saveNote(r: MembershipRequest, note: string) {
    this.service.saveNote(r.reference, note);
  }

  approve(r: MembershipRequest) {
    this.service.decide(r.reference, 'validee').subscribe({
      next: () => this.feedback.set(`Demande validée. ${r.firstName} reçoit son lien de création de mot de passe.`),
      error: (e) => this.feedback.set(errorMessage(e)),
    });
  }

  openDialog(kind: Dialog) {
    this.dialog.set(kind);
    this.dialogText.set('');
  }

  confirmDialog(r: MembershipRequest) {
    const kind = this.dialog();
    const message = this.dialogText().trim();
    if (kind === 'complement') {
      this.service.decide(r.reference, 'complement', { messageToApplicant: message }).subscribe({
        next: () => this.feedback.set(`Demande de complément envoyée à ${r.firstName}.`),
        error: (e) => this.feedback.set(errorMessage(e)),
      });
    } else if (kind === 'refus') {
      this.service.decide(r.reference, 'refusee', { messageToApplicant: message }).subscribe({
        next: () => this.feedback.set(`Demande refusée. Un e-mail est envoyé à ${r.firstName}.`),
        error: (e) => this.feedback.set(errorMessage(e)),
      });
    }
    this.dialog.set(null);
  }
}
