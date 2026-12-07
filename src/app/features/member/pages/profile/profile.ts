import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ContentService } from '../../../../core/services/content.service';
import { injectCurrentMember } from '../../../../core/services/current-member';
import { MembersService } from '../../../../core/services/members.service';
import { InitialsPipe } from '../../../../shared/pipes/initials.pipe';

@Component({
  selector: 'app-profile-page',
  imports: [ReactiveFormsModule, InitialsPipe],
  templateUrl: './profile.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfilePage {
  private readonly members = inject(MembersService);
  protected readonly member = injectCurrentMember();
  protected readonly poles = toSignal(inject(ContentService).poles(), { initialValue: [] });
  protected readonly saved = signal(false);
  protected readonly visible = signal(true);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    title: ['', Validators.required],
    organization: ['', Validators.required],
    phone: [''],
    linkedin: [''],
    bio: [''],
  });

  constructor() {
    effect(() => {
      const m = this.member();
      this.form.patchValue({
        firstName: m.firstName,
        lastName: m.lastName,
        title: m.title,
        organization: m.organization,
        phone: m.phone ?? '',
        linkedin: m.linkedin ?? '',
        bio: m.bio ?? '',
      });
    });
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.members.update(this.member().id, this.form.getRawValue()).subscribe(() => {
      this.saved.set(true);
      setTimeout(() => this.saved.set(false), 3000);
    });
  }
}
