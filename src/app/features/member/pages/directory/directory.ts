import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { SUB_REGIONS } from '../../../../core/config/site.config';
import { Member } from '../../../../core/models';
import { CATEGORY_LABELS } from '../../../../core/models/labels';
import { ContentService } from '../../../../core/services/content.service';
import { injectCurrentMember } from '../../../../core/services/current-member';
import { MembersService } from '../../../../core/services/members.service';
import { Icon, Pagination, Skeleton } from '../../../../shared/components';
import { Pager, Search } from '../../../../shared/utils';
import { MemberAvatar } from '../../components/member-avatar';
import { Watermark } from '../../components/watermark';

@Component({
  selector: 'app-directory-page',
  imports: [DatePipe, Icon, Pagination, Skeleton, MemberAvatar, Watermark],
  templateUrl: './directory.html',
  styleUrl: './directory.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'close()' },
})
export class DirectoryPage {
  private readonly router = inject(Router);
  private readonly members = inject(MembersService).members;
  protected readonly me = injectCurrentMember();
  protected readonly poles = toSignal(inject(ContentService).poles(), { initialValue: [] });
  protected readonly regions = SUB_REGIONS;
  protected readonly categories = CATEGORY_LABELS;

  /** ?membre=m3 ouvre directement une fiche (lien depuis la recherche rapide). */
  readonly membre = input<string>();

  protected readonly search = new Search(300);
  protected readonly region = signal('');
  protected readonly pole = signal('');
  protected readonly view = signal<'grid' | 'list'>('grid');
  protected readonly selected = signal<Member | null>(null);

  private readonly listed = computed(() => this.members().filter((m) => m.status === 'actif' && m.listed !== false));
  protected readonly countries = computed(() => new Set(this.listed().map((m) => m.country)).size);

  protected readonly results = computed(() => {
    const q = this.search.query();
    return this.listed()
      .filter(
        (m) =>
          (!q || `${m.firstName} ${m.lastName} ${m.organization} ${m.country} ${m.title} ${m.city ?? ''}`.toLowerCase().includes(q)) &&
          (!this.region() || m.subRegion === this.region()) &&
          (!this.pole() || m.poles.includes(this.pole())),
      )
      .sort((a, b) => a.lastName.localeCompare(b.lastName, 'fr'));
  });
  protected readonly pager = new Pager(this.results, 12);
  protected readonly filtered = computed(() => !!(this.search.query() || this.region() || this.pole()));

  constructor() {
    effect(() => {
      const id = this.membre();
      if (id) this.selected.set(this.members().find((m) => m.id === id) ?? null);
    });
  }

  protected poleName(slug: string) {
    return this.poles().find((p) => p.slug === slug)?.short ?? slug;
  }

  protected open(m: Member) {
    this.selected.set(m);
  }

  protected close() {
    if (!this.selected()) return;
    this.selected.set(null);
    if (this.membre()) this.router.navigate([], { queryParams: { membre: null }, queryParamsHandling: 'merge', replaceUrl: true });
  }

  protected reset() {
    this.search.clear();
    this.region.set('');
    this.pole.set('');
  }

  protected linkedin(m: Member) {
    return m.linkedin && m.linkedin !== '#' ? m.linkedin : null;
  }
}
