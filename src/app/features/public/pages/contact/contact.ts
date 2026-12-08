import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SITE } from '../../../../core/config/site.config';
import { ContentService } from '../../../../core/services/content.service';
import { Icon } from '../../../../shared/components';
import { TranslatePipe } from '../../../../core/i18n';

@Component({
  selector: 'app-contact-page',
  imports: [ReactiveFormsModule, Icon, TranslatePipe],
  templateUrl: './contact.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactPage {
  private readonly content = inject(ContentService);
  protected readonly site = SITE;
  protected readonly sent = signal(false);
  protected readonly subjects = ['Question générale', 'Adhésion', 'Partenariat', 'Presse', 'Autre'];

  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    subject: ['Question générale'],
    body: ['', [Validators.required, Validators.minLength(10)]],
  });

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.content.sendContact(this.form.getRawValue()).subscribe(() => this.sent.set(true));
  }
}
