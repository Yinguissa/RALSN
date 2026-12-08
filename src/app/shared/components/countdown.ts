import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import { TranslatePipe } from '../../core/i18n';

// Compte à rebours jusqu'à une date (jours, heures, minutes, secondes).
@Component({
  selector: 'app-countdown',
  imports: [TranslatePipe],
  template: `
    <div class="cd" [class.compact]="compact()">
      @for (part of parts(); track part.label) {
        <div class="cell">
          <strong>{{ part.value }}</strong>
          <span>{{ part.label | t }}</span>
        </div>
      }
    </div>
  `,
  styles: `
    .cd {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
    }
    .cell {
      background: var(--ink-soft);
      border: 1px solid var(--ink-line);
      border-radius: 14px;
      padding: 12px 6px;
      text-align: center;
    }
    strong {
      display: block;
      font-family: var(--font-title);
      font-size: 1.7rem;
      font-weight: 600;
      line-height: 1.1;
    }
    span {
      font-size: 0.72rem;
      opacity: 0.7;
    }
    .compact strong {
      font-size: 1.3rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Countdown {
  readonly target = input.required<string>();
  readonly compact = input(false);

  private readonly now = signal(Date.now());

  protected readonly parts = computed(() => {
    const diff = Math.max(0, new Date(this.target()).getTime() - this.now());
    const s = Math.floor(diff / 1000);
    const pad = (n: number) => String(n).padStart(2, '0');
    return [
      { label: 'count.days' as const, value: String(Math.floor(s / 86400)) },
      { label: 'count.hours' as const, value: pad(Math.floor((s % 86400) / 3600)) },
      { label: 'count.minutes' as const, value: pad(Math.floor((s % 3600) / 60)) },
      { label: 'count.seconds' as const, value: pad(s % 60) },
    ];
  });

  constructor() {
    const timer = setInterval(() => this.now.set(Date.now()), 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
}
