import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { SUB_REGIONS } from '../../../../core/config/site.config';
import { Member } from '../../../../core/models';
import { CATEGORY_LABELS } from '../../../../core/models/labels';
import { ContentService } from '../../../../core/services/content.service';
import { MembersService } from '../../../../core/services/members.service';
import { Icon, Pagination, Skeleton } from '../../../../shared/components';
import { Pager, Search } from '../../../../shared/utils';
import { InitialsPipe } from '../../../../shared/pipes/initials.pipe';

@Component({
  selector: 'app-directory-page',
  imports: [Icon, InitialsPipe, Pagination, Skeleton],
  templateUrl: './directory.html',
  styleUrl: './directory.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DirectoryPage {
  private readonly members = inject(MembersService).members;
  protected readonly poles = toSignal(inject(ContentService).poles(), { initialValue: [] });
  protected readonly regions = SUB_REGIONS;
  protected readonly categories = CATEGORY_LABELS;

  protected readonly search = new Search();
  protected readonly region = signal('');
  protected readonly pole = signal('');
  protected readonly selected = signal<Member | null>(null);

  protected readonly results = computed(() => {
    const q = this.search.query();
    return this.members().filter(
      (m) =>
        m.status === 'actif' &&
        (!q || `${m.firstName} ${m.lastName} ${m.organization} ${m.country} ${m.title}`.toLowerCase().includes(q)) &&
        (!this.region() || m.subRegion === this.region()) &&
        (!this.pole() || m.poles.includes(this.pole())),
    );
  });
  protected readonly pager = new Pager(this.results, 9);

  protected poleName(slug: string) {
    return this.poles().find((p) => p.slug === slug)?.short ?? slug;
  }

  protected reset() {
    this.search.clear();
    this.region.set('');
    this.pole.set('');
  }
}
