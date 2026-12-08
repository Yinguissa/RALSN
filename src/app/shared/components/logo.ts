import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../../core/config/site.config';
import { TranslatePipe } from '../../core/i18n';

// Logo officiel du réseau (public/images/logo-ralsn.png).
@Component({
  selector: 'app-logo',
  imports: [RouterLink, TranslatePipe],
  template: `
    <a class="logo" [class.on-dark]="dark()" [routerLink]="link()" [attr.aria-label]="site.shortName + ', ' + ('logo.home' | t)">
      <span class="mark"><img src="images/logo-ralsn.png" alt="" width="400" height="302" /></span>
      @if (!compact()) {
        <span class="text">
          <span class="short">{{ site.shortName }}</span>
          <span class="name">{{ 'logo.line1' | t }}<br />{{ 'logo.line2' | t }}</span>
        </span>
      }
    </a>
  `,
  styles: `
    .logo {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      text-decoration: none;
      color: var(--ink);
    }
    .mark {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: 44px;
      padding: 3px 5px;
      border-radius: 12px;
      background: var(--white, #fff);
      img {
        display: block;
        height: 100%;
        width: auto;
      }
    }
    .text {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .short {
      font-family: var(--font-title);
      font-weight: 700;
      font-size: 1rem;
      letter-spacing: 0.04em;
      line-height: 1;
    }
    .name {
      font-size: 0.72rem;
      line-height: 1.2;
      font-weight: 600;
      color: var(--muted);
    }
    .on-dark {
      color: var(--white);
      .name {
        color: rgba(255, 255, 255, 0.75);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Logo {
  protected readonly site = SITE;
  readonly dark = input(false);
  readonly compact = input(false);
  readonly link = input('/');
}
