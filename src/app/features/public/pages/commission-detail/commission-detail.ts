import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { ContentService } from '../../../../core/services/content.service';
import { TranslatePipe } from '../../../../core/i18n';
import { Icon } from '../../../../shared/components';
import { Reveal } from '../../../../shared/directives';
import { Cover } from '../../components/cover';

@Component({
  selector: 'app-commission-detail-page',
  imports: [RouterLink, Icon, Reveal, Cover, TranslatePipe],
  templateUrl: './commission-detail.html',
  styleUrl: './commission-detail.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommissionDetailPage {
  private readonly content = inject(ContentService);
  readonly slug = input.required<string>();

  private readonly all = toSignal(this.content.poles(), { initialValue: [] });
  protected readonly commission = toSignal(
    toObservable(this.slug).pipe(switchMap((slug) => this.content.pole(slug))),
  );

  /** Position de la commission (01, 02...) et commissions voisines. */
  protected readonly index = computed(() => this.all().findIndex((p) => p.slug === this.slug()));
  protected readonly number = computed(() => String(this.index() + 1).padStart(2, '0'));
  protected readonly others = computed(() => this.all().filter((p) => p.slug !== this.slug()));
}
