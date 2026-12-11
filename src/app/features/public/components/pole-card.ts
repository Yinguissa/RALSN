import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Pole } from '../../../core/models';
import { Icon } from '../../../shared/components';

@Component({
  selector: 'app-pole-card',
  imports: [RouterLink, Icon],
  template: `
    <a class="pole" [class.pole--light]="light()" [routerLink]="['/commissions', pole().slug]">
      <app-icon [name]="pole().icon" [size]="22" />
      <h3>{{ pole().name }}</h3>
      <p>{{ pole().membersCount }} membres</p>
    </a>
  `,
  styles: `
    .pole {
      display: flex;
      flex-direction: column;
      gap: 14px;
      height: 100%;
      padding: 24px;
      border-radius: var(--radius-md);
      background: var(--ink-soft);
      border: 1px solid var(--ink-line);
      color: var(--white);
      text-decoration: none;
      transition: border-color 0.15s;

      &:hover {
        border-color: var(--green-bright);
      }
      app-icon {
        color: var(--green-bright);
      }
      h3 {
        margin: 8px 0 0;
        font-size: 1.1rem;
      }
      p {
        margin: 0;
        font-size: 0.82rem;
        opacity: 0.65;
      }
    }
    .pole--light {
      background: var(--white);
      border-color: var(--line);
      color: var(--ink);
      &:hover {
        border-color: var(--ink);
      }
      app-icon {
        color: var(--green-text);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PoleCard {
  readonly pole = input.required<Pole>();
  readonly light = input(false);
}
