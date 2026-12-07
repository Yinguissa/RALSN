import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { STATUS_LABELS } from '../../core/models/labels';
import { RequestStatus } from '../../core/models';

@Component({
  selector: 'app-status-badge',
  template: `<span class="badge" [class]="'badge is-' + status()">{{ label() }}</span>`,
  styles: `
    .badge {
      display: inline-flex;
      padding: 3px 10px;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 600;
      white-space: nowrap;
    }
    .is-nouvelle {
      background: var(--status-new-bg);
      color: var(--status-new-fg);
    }
    .is-en-examen {
      background: var(--status-review-bg);
      color: var(--status-review-fg);
    }
    .is-complement,
    .is-refusee {
      background: var(--status-info-bg);
      color: var(--status-info-fg);
    }
    .is-validee {
      background: var(--status-ok-bg);
      color: var(--status-ok-fg);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusBadge {
  readonly status = input.required<RequestStatus>();
  protected readonly label = computed(() => STATUS_LABELS[this.status()]);
}
