import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SupportDesk } from '../../../../shared/support/support-desk';

// Espace membre > Support : écrire au Bureau du RALSN et suivre ses demandes.
@Component({
  selector: 'app-member-support-page',
  imports: [SupportDesk],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="m-head">
      <div>
        <h1>Support</h1>
        <p>
          Une question ? Écrivez au Bureau du RALSN. Vous pouvez joindre des captures d'écran et des
          documents.
        </p>
      </div>
    </header>
    <app-support-desk mode="member" />
  `,
})
export class MemberSupportPage {}
