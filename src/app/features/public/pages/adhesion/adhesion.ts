import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { COUNTRIES } from '../../../../core/data/countries.data';
import { MemberCategory, MembershipRequest } from '../../../../core/models';
import { CATEGORY_DETAILS, CATEGORY_LABELS } from '../../../../core/models/labels';
import { ContentService } from '../../../../core/services/content.service';
import { MembershipService } from '../../../../core/services/membership.service';
import { errorMessage } from '../../../../core/services/api';
import { Icon } from '../../../../shared/components';

// Demande d'adhésion en trois étapes, puis écran de confirmation avec suivi.
@Component({
  selector: 'app-adhesion-page',
  imports: [ReactiveFormsModule, RouterLink, Icon],
  templateUrl: './adhesion.html',
  styleUrl: './adhesion.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdhesionPage implements OnInit {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly membership = inject(MembershipService);

  /** Commission présélectionnée depuis une page commission (?pole=...). */
  readonly pole = input<string>();

  protected readonly poles = toSignal(inject(ContentService).poles(), { initialValue: [] });
  protected readonly countries = COUNTRIES;
  protected readonly categories = CATEGORY_DETAILS;
  protected readonly categoryLabels = CATEGORY_LABELS;
  protected readonly orgTypes = ['Ministère', 'Agence nationale', 'Institution régionale', 'Partenaire technique ou financier', 'Université ou recherche', 'Secteur privé', 'Autre'];
  protected readonly teamSizes = ['1 à 5', '6 à 20', '21 à 50', 'Plus de 50'];

  protected readonly steps = ['Identité', 'Organisation', 'Adhésion'];
  protected readonly step = signal(0);
  protected readonly sending = signal(false);
  protected readonly error = signal('');
  protected readonly result = signal<MembershipRequest | null>(null);

  protected readonly identity = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^[+0-9 ]{8,}$/)]],
  });

  protected readonly organization = this.fb.group({
    title: ['', Validators.required],
    organization: ['', Validators.required],
    orgType: ['', Validators.required],
    country: ['', Validators.required],
    teamSize: ['', Validators.required],
  });

  protected readonly membershipForm = this.fb.group({
    category: this.fb.control<MemberCategory>('titulaire'),
    poles: this.fb.control<string[]>([]),
    motivation: ['', [Validators.required, Validators.minLength(30)]],
    directoryConsent: [true],
    terms: [false, Validators.requiredTrue],
  });

  private readonly forms = [this.identity, this.organization, this.membershipForm];

  protected readonly subRegion = computed(() => {
    this.step();
    return COUNTRIES.find((c) => c.name === this.organization.controls.country.value)?.region ?? '';
  });

  ngOnInit() {
    const preset = this.pole();
    if (preset) {
      this.membershipForm.controls.poles.setValue([preset]);
    }
  }

  protected invalid(group: 'identity' | 'organization' | 'membershipForm', name: string): boolean {
    const control = (this[group] as FormGroup).get(name);
    return !!control && control.touched && control.invalid;
  }

  protected togglePole(slug: string) {
    const ctrl = this.membershipForm.controls.poles;
    const list = ctrl.value;
    ctrl.setValue(list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug]);
  }

  protected next() {
    const form = this.forms[this.step()];
    if (form.invalid) {
      form.markAllAsTouched();
      return;
    }
    this.step.update((s) => s + 1);
    window.scrollTo({ top: 0 });
  }

  protected back() {
    this.step.update((s) => Math.max(0, s - 1));
  }

  protected submit() {
    if (this.membershipForm.invalid) {
      this.membershipForm.markAllAsTouched();
      return;
    }
    const { terms: _terms, ...membership } = this.membershipForm.getRawValue();
    this.sending.set(true);
    this.error.set('');
    this.membership
      .submit({
        ...this.identity.getRawValue(),
        ...this.organization.getRawValue(),
        ...membership,
        subRegion: this.subRegion(),
      })
      .subscribe({
        next: (request) => {
          this.sending.set(false);
          this.result.set(request);
          window.scrollTo({ top: 0 });
        },
        error: (e) => {
          this.sending.set(false);
          this.error.set(errorMessage(e));
        },
      });
  }
}
