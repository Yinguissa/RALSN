import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../../core/config/site.config';
import { TranslatePipe } from '../../core/i18n';

// Logo officiel : l'emblème (l'Afrique en réseau autour de la croix), « RALSN » en grand, le nom complet dessous.
// Sur fond sombre, la version claire de l'emblème (le marine devient blanc, le vert reste vert).
@Component({
  selector: 'app-logo',
  imports: [RouterLink, TranslatePipe],
  template: `
    <a class="logo" [class.on-dark]="dark()" [routerLink]="link()" [attr.aria-label]="site.shortName + ', ' + ('logo.home' | t)">
      <img
        class="mark"
        [src]="dark() ? 'images/logo-ralsn-blanc.png' : 'images/logo-ralsn.png'"
        alt=""
        width="303"
        height="320"
      />
      @if (!compact()) {
        <span class="text">
          <strong>{{ site.shortName }}</strong>
          <span>{{ 'logo.line1' | t }}</span>
          <span>{{ 'logo.line2' | t }}</span>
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
      color: var(--forest);
    }
    .mark {
      display: block;
      flex: none;
      width: auto;
      height: 46px;
    }
    // « RALSN » en grand, puis le nom complet sur deux lignes, comme sur le logo.
    .text {
      display: flex;
      flex-direction: column;
      white-space: nowrap;
      strong {
        font-family: var(--font-title);
        font-size: 1.32rem;
        font-weight: 800;
        line-height: 1;
        letter-spacing: 0.01em;
      }
      span {
        font-size: 0.64rem;
        font-weight: 600;
        line-height: 1.25;
        color: var(--forest);
        opacity: 0.85;
      }
      strong + span {
        margin-top: 3px;
      }
    }
    .on-dark {
      color: var(--white);
      .text span {
        color: var(--white);
        opacity: 0.8;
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
