import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { ContentService } from '../../../../core/services/content.service';
import { Icon } from '../../../../shared/components';

@Component({
  selector: 'app-pole-detail-page',
  imports: [RouterLink, Icon],
  templateUrl: './pole-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PoleDetailPage {
  private readonly content = inject(ContentService);
  readonly slug = input.required<string>();

  protected readonly pole = toSignal(
    toObservable(this.slug).pipe(switchMap((slug) => this.content.pole(slug))),
  );
}
