import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Member } from '../../../core/models';

/** Photo du membre, ou ses initiales sur sa couleur. */
@Component({
  selector: 'app-member-avatar',
  template: `
    @if (member(); as m) {
      @if (m.photo) {
        <img [src]="m.photo" [alt]="m.firstName + ' ' + m.lastName" />
      } @else {
        <span [style.background]="m.color">{{ initials() }}</span>
      }
    }
  `,
  styles: `
    :host {
      --size: 40px;
      display: inline-flex;
      flex: none;
      width: var(--size);
      height: var(--size);
      border-radius: 50%;
      overflow: hidden;
      font-family: var(--font-title);
      font-weight: 600;
      font-size: calc(var(--size) * 0.36);
      color: var(--white);
      box-shadow: 0 0 0 2px var(--ring, transparent);
    }
    img,
    span {
      width: 100%;
      height: 100%;
    }
    img {
      object-fit: cover;
    }
    span {
      display: flex;
      align-items: center;
      justify-content: center;
      letter-spacing: 0.02em;
    }
  `,
  host: { '[style.--size.px]': 'size()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberAvatar {
  readonly member = input<Member | undefined>();
  readonly size = input(40);
  protected readonly initials = computed(() => {
    const m = this.member();
    return m ? (m.firstName[0] + m.lastName[0]).toUpperCase() : '';
  });
}
