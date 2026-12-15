import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SupportDesk } from '../../../../shared/support/support-desk';

// Back-office > Support : les demandes des utilisateurs, auxquelles le Super admin et le Bureau répondent.
@Component({
  selector: 'app-admin-support-page',
  imports: [SupportDesk],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="bo-page-head">
      <div>
        <h1>Support</h1>
        <p>Les demandes des membres. Chaque réponse leur arrive aussi en notification.</p>
      </div>
    </header>
    <app-support-desk mode="staff" />
  `,
})
export class AdminSupportPage {}
