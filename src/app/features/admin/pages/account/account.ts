import { OtpSetting } from '../../../../shared/components/otp-setting';
import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ROLE_LABELS } from '../../../../core/models/labels';
import { AccountService } from '../../../../core/services/account.service';
import { AuthService } from '../../../../core/services/auth.service';
import { Icon } from '../../../../shared/components';

// Mon compte (back-office) : mot de passe et appareils de confiance.
// Ouvert à tous les rôles d'administration, auditeur compris.
@Component({
  selector: 'app-admin-account-page',
  imports: [ReactiveFormsModule, DatePipe, Icon, OtpSetting],
  templateUrl: './account.html',
  styleUrl: './account.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminAccountPage {
  private readonly fb = inject(FormBuilder).nonNullable;
  protected readonly auth = inject(AuthService);
  protected readonly account = inject(AccountService);
  protected readonly roles = ROLE_LABELS;

  protected readonly form = this.fb.group({
    current: ['', Validators.required],
    next: ['', [Validators.required, Validators.minLength(10)]],
    confirm: ['', Validators.required],
  });
  private readonly value = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });

  protected readonly show = signal(false);
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly notice = signal('');

  protected readonly strength = computed(() => {
    const p = this.value().next ?? '';
    let s = 0;
    if (p.length >= 10) s++;
    if (p.length >= 14) s++;
    if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++;
    if (/\d/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return Math.min(4, s);
  });
  protected readonly strengthLabel = computed(() => ['Trop court', 'Faible', 'Correct', 'Bon', 'Excellent'][this.strength()]);
  protected readonly mismatch = computed(() => {
    const v = this.value();
    return !!v.confirm && v.next !== v.confirm;
  });

  protected submit() {
    this.error.set('');
    const { current, next } = this.form.getRawValue();
    if (this.form.invalid || this.mismatch()) {
      this.form.markAllAsTouched();
      this.error.set(this.mismatch() ? 'Les deux mots de passe ne sont pas identiques.' : 'Remplissez les trois champs (au moins 10 caractères).');
      return;
    }
    if (!/[A-Za-z]/.test(next) || !/\d/.test(next)) {
      this.error.set('Le nouveau mot de passe doit contenir des lettres et des chiffres.');
      return;
    }
    if (next === current) {
      this.error.set("Le nouveau mot de passe doit être différent de l'actuel.");
      return;
    }
    this.saving.set(true);
    this.account.changePassword(current, next).subscribe({
      next: () => {
        this.saving.set(false);
        this.form.reset();
        this.flash('Mot de passe modifié. Un e-mail de confirmation vous a été envoyé, et vos autres appareils ont été oubliés.');
      },
      error: (e: { message?: string }) => {
        this.saving.set(false);
        this.error.set(e?.message ?? 'Impossible de changer le mot de passe.');
      },
    });
  }

  protected forget(id: string) {
    this.account.forget(id).subscribe(() => this.flash('Appareil oublié.'));
  }

  protected forgetAll() {
    this.account.forgetAll().subscribe(() => this.flash('Tous vos autres appareils ont été oubliés.'));
  }

  private flash(text: string) {
    this.notice.set(text);
    setTimeout(() => this.notice.set(''), 5000);
  }
}
