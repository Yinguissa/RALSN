import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { SITE } from '../../../../core/config/site.config';
import { CATEGORY_LABELS } from '../../../../core/models/labels';
import { ContentService } from '../../../../core/services/content.service';
import { EventsService } from '../../../../core/services/events.service';
import { MembersService } from '../../../../core/services/members.service';
import { MembershipService } from '../../../../core/services/membership.service';
import { StatusBadge } from '../../../../shared/components';
import { DatePipe } from '@angular/common';
import { CountUp } from '../../../../shared/directives';

@Component({
  selector: 'app-admin-dashboard-page',
  imports: [RouterLink, StatusBadge, DatePipe, CountUp],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminDashboardPage {
  private readonly members = inject(MembersService).members;
  protected readonly membership = inject(MembershipService);
  protected readonly figures = toSignal(inject(ContentService).keyFigures());
  private readonly events = toSignal(inject(EventsService).upcoming(), { initialValue: [] });
  protected readonly site = SITE;
  protected readonly categories = CATEGORY_LABELS;
  protected readonly today = new Date();

  protected readonly countries = computed(() => this.figures()?.countries ?? 0);
  protected readonly feesPaid = computed(() => {
    const list = this.members();
    const paid = list.filter((m) => m.feeStatus === 'a-jour').length;
    return { paid, total: list.length, percent: Math.round((paid / Math.max(1, list.length)) * 100) };
  });
  protected readonly launch = computed(() => this.events()[0]);
  protected readonly late = computed(
    () =>
      this.membership
        .requests()
        .filter((r) => ['nouvelle', 'en-examen'].includes(r.status) && Date.now() - new Date(r.submittedAt).getTime() > 10 * 86400000)
        .length,
  );
  protected readonly latest = computed(() => this.membership.requests().slice(0, 5));

  // Nouveaux membres validés par mois (exemple).
  protected readonly chart = [
    { m: 'J', v: 0 }, { m: 'F', v: 0 }, { m: 'M', v: 0 }, { m: 'A', v: 0 }, { m: 'M', v: 0 }, { m: 'J', v: 0 },
    { m: 'J', v: 0 }, { m: 'A', v: 0 }, { m: 'S', v: 0 }, { m: 'O', v: 0 }, { m: 'N', v: 34 }, { m: 'D', v: 7 },
  ];
  protected readonly chartMax = Math.max(...this.chart.map((c) => c.v));

  protected readonly tasks = signal([
    { label: 'Examiner les demandes en retard', done: false },
    { label: 'Relancer les cotisations impayées', done: false },
    { label: "Publier le compte rendu de l'assemblée constitutive", done: true },
    { label: 'Confirmer le programme du lancement', done: false },
  ]);

  toggle(i: number) {
    this.tasks.update((list) => list.map((t, idx) => (idx === i ? { ...t, done: !t.done } : t)));
  }
}
