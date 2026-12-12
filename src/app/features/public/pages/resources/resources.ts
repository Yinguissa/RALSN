import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { ContentService } from '../../../../core/services/content.service';
import { Icon, Pagination, Skeleton } from '../../../../shared/components';
import { Pager, Search } from '../../../../shared/utils';
import { TranslatePipe } from '../../../../core/i18n';

@Component({
  selector: 'app-resources-page',
  imports: [RouterLink, DatePipe, Icon, TranslatePipe, Pagination, Skeleton],
  templateUrl: './resources.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResourcesPage {
  protected readonly auth = inject(AuthService);
  protected readonly content = inject(ContentService);
  private readonly all = toSignal(this.content.resources(), { initialValue: [] });

  protected readonly search = new Search();
  protected readonly category = signal('');
  protected readonly access = signal('');
  protected readonly categories = ['Statuts', 'Compte rendu', 'Guide', 'Étude', 'Stratégie'];

  protected readonly results = computed(() => {
    const q = this.search.query();
    return this.all().filter(
      (r) =>
        (!q || r.title.toLowerCase().includes(q)) &&
        (!this.category() || r.category === this.category()) &&
        (!this.access() || r.access === this.access()),
    );
  });
  protected readonly pager = new Pager(this.results, 8);

  protected reset() {
    this.search.clear();
    this.category.set('');
    this.access.set('');
  }
}
