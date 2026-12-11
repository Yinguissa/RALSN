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
          <span>{{ 'logo.line1' | t }}</span>
          <span>{{ 'logo.line2' | t }}</span>
          <span>{{ 'logo.line3' | t }} <b>({{ site.shortName }})</b></span>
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
    // Nom complet sur trois lignes, sans retour à la ligne imprévu.
    .text {
      display: flex;
      flex-direction: column;
      font-family: var(--font-title);
      font-size: 0.68rem;
      font-weight: 700;
      line-height: 1.18;
      letter-spacing: 0.03em;
      text-transform: uppercase;
      white-space: nowrap;
    }
    b {
      color: var(--green-text);
      letter-spacing: 0.05em;
    }
    .on-dark {
      color: var(--white);
      b {
        color: var(--laurel-light);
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
