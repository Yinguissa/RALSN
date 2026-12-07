import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { SUB_REGIONS } from '../../../../core/config/site.config';
import { CATEGORY_LABELS, FEE_LABELS } from '../../../../core/models/labels';
import { MembersService } from '../../../../core/services/members.service';
import { Icon } from '../../../../shared/components';
import { InitialsPipe } from '../../../../shared/pipes/initials.pipe';

@Component({
  selector: 'app-admin-members-page',
  imports: [Icon, InitialsPipe],
  templateUrl: './members.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MembersPage {
  protected readonly service = inject(MembersService);
  protected readonly regions = SUB_REGIONS;
  protected readonly categories = CATEGORY_LABELS;
  protected readonly fees = FEE_LABELS;
  protected readonly categoryIds = Object.keys(CATEGORY_LABELS) as (keyof typeof CATEGORY_LABELS)[];

  protected readonly query = signal('');
  protected readonly region = signal('');
  protected readonly category = signal('');
  protected readonly fee = signal('');

  protected readonly results = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.service.members().filter(
      (m) =>
        (!q || `${m.firstName} ${m.lastName} ${m.country} ${m.email}`.toLowerCase().includes(q)) &&
        (!this.region() || m.subRegion === this.region()) &&
        (!this.category() || m.category === this.category()) &&
        (!this.fee() || m.feeStatus === this.fee()),
    );
  });

  protected readonly csv = computed(() => this.service.exportCsv(this.results()));
}
