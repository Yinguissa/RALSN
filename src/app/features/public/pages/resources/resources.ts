import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { ContentService } from '../../../../core/services/content.service';
import { Icon } from '../../../../shared/components';
import { TranslatePipe } from '../../../../core/i18n';

@Component({
  selector: 'app-resources-page',
  imports: [RouterLink, DatePipe, Icon, TranslatePipe],
  templateUrl: './resources.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResourcesPage {
  protected readonly auth = inject(AuthService);
  private readonly all = toSignal(inject(ContentService).resources(), { initialValue: [] });

  protected readonly query = signal('');
  protected readonly category = signal('');
  protected readonly access = signal('');
  protected readonly categories = ['Statuts', 'Compte rendu', 'Guide', 'Étude', 'Stratégie'];

  protected readonly results = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.all().filter(
      (r) =>
        (!q || r.title.toLowerCase().includes(q)) &&
        (!this.category() || r.category === this.category()) &&
        (!this.access() || r.access === this.access()),
    );
  });

  protected reset() {
    this.query.set('');
    this.category.set('');
    this.access.set('');
  }
}
