import { OtpSetting } from '../../../../shared/components/otp-setting';
import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CATEGORY_LABELS } from '../../../../core/models/labels';
import { AccountService } from '../../../../core/services/account.service';
import { ContentService } from '../../../../core/services/content.service';
import { injectCurrentMember } from '../../../../core/services/current-member';
import { errorMessage } from '../../../../core/services/api';
import { MembersService } from '../../../../core/services/members.service';
import { Icon } from '../../../../shared/components';
import { MemberAvatar } from '../../components/member-avatar';
import { profileScore } from '../../components/profile-completion';

const SECTIONS = [
  { id: 'identite', label: 'Identité', icon: 'user' },
  { id: 'coordonnees', label: 'Coordonnées', icon: 'mail' },
  { id: 'commissions', label: 'Commissions', icon: 'layers' },
  { id: 'confidentialite', label: 'Confidentialité', icon: 'eye' },
  { id: 'securite', label: 'Sécurité', icon: 'key' },
  { id: 'appareils', label: 'Appareils connectés', icon: 'laptop' },
];

@Component({
  selector: 'app-profile-page',
  imports: [ReactiveFormsModule, RouterLink, DatePipe, Icon, MemberAvatar, OtpSetting],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfilePage {
  private readonly members = inject(MembersService);
  protected readonly account = inject(AccountService);
  protected readonly member = injectCurrentMember();
  protected readonly poles = toSignal(inject(ContentService).poles(), { initialValue: [] });
  protected readonly categories = CATEGORY_LABELS;
  protected readonly sections = SECTIONS;
  protected readonly bioMax = 400;

  protected readonly toast = signal('');
  protected readonly photo = signal<string | undefined>(undefined);
  protected readonly photoError = signal('');
  protected readonly dragging = signal(false);

  private readonly fb = inject(FormBuilder).nonNullable;
  protected readonly form = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    title: ['', Validators.required],
    organization: ['', Validators.required],
    city: [''],
    bio: ['', Validators.maxLength(400)],
    phone: [''],
    linkedin: ['', Validators.pattern(/^(https?:\/\/)?([\w-]+\.)?linkedin\.com\/.*$|^$/)],
  });
  private readonly formValue = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });

  protected readonly prefs = this.fb.group({ listed: [true], showPhone: [true], digest: [true] });

  protected readonly password = this.fb.group({
    current: ['', Validators.required],
    next: ['', [Validators.required, Validators.minLength(10)]],
    confirm: ['', Validators.required],
  });
  protected readonly showPassword = signal(false);
  private readonly passwordValue = toSignal(this.password.valueChanges, { initialValue: this.password.getRawValue() });
  protected readonly strength = computed(() => {
    const p = this.passwordValue().next ?? '';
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
    const v = this.passwordValue();
    return !!v.confirm && v.next !== v.confirm;
  });
  protected readonly passwordError = signal('');
  protected readonly savingPassword = signal(false);

  /** Aperçu en direct du profil (score, carte). */
  protected readonly preview = computed(() => ({ ...this.member(), ...this.formValue(), photo: this.photo() }));
  protected readonly score = computed(() => profileScore(this.preview() as never));
  protected readonly bioLength = computed(() => (this.formValue().bio ?? '').length);
  protected readonly dirty = signal(false);

  constructor() {
    // Remplit les formulaires avec la fiche du membre (une fois, puis à chaque enregistrement).
    effect(() => {
      const m = this.member();
      untracked(() => {
        if (!this.dirty()) this.reset(m);
      });
    });
    this.form.valueChanges.subscribe(() => this.dirty.set(this.form.dirty));
  }

  private reset(m = this.member()) {
    this.form.reset({
      firstName: m.firstName,
      lastName: m.lastName,
      title: m.title,
      organization: m.organization,
      city: m.city ?? '',
      bio: m.bio ?? '',
      phone: m.phone?.includes('[') ? '' : (m.phone ?? ''),
      linkedin: m.linkedin === '#' ? '' : (m.linkedin ?? ''),
    });
    this.prefs.reset({ listed: m.listed !== false, showPhone: m.showPhone !== false, digest: m.digest !== false }, { emitEvent: false });
    this.photo.set(m.photo);
    this.dirty.set(false);
  }

  protected cancel() {
    this.reset();
  }

  protected onFile(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) this.readPhoto(file);
    (event.target as HTMLInputElement).value = '';
  }

  protected onDrop(event: DragEvent) {
    event.preventDefault();
    this.dragging.set(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) this.readPhoto(file);
  }

  private readPhoto(file: File) {
    this.photoError.set('');
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
      this.photoError.set('Formats acceptés : JPG, PNG ou WebP.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      this.photoError.set('La photo doit faire moins de 3 Mo.');
      return;
    }
    // Recadrée en carré 400 × 400 pour rester légère.
    const img = new Image();
    img.onload = () => {
      const size = 400;
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      const side = Math.min(img.width, img.height);
      canvas.getContext('2d')!.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
      this.photo.set(canvas.toDataURL('image/jpeg', 0.86));
      this.dirty.set(true);
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(file);
  }

  protected removePhoto() {
    this.photo.set(undefined);
    this.dirty.set(true);
  }

  protected save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      document.getElementById('identite')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    this.members.update(this.member().id, { ...this.form.getRawValue(), photo: this.photo() }).subscribe({
      next: () => {
        this.dirty.set(false);
        this.flash('Profil enregistré. Il est à jour dans l’annuaire.');
      },
      error: (e) => this.flash(errorMessage(e)),
    });
  }

  protected togglePole(slug: string) {
    const m = this.member();
    const poles = m.poles.includes(slug) ? m.poles.filter((p) => p !== slug) : [...m.poles, slug];
    this.members.update(m.id, { poles }).subscribe();
  }

  protected savePrefs() {
    this.members.update(this.member().id, this.prefs.getRawValue()).subscribe(() => this.flash('Préférences enregistrées.'));
  }

  protected changePassword() {
    this.passwordError.set('');
    if (this.password.invalid || this.mismatch()) {
      this.password.markAllAsTouched();
      return;
    }
    const { current, next } = this.password.getRawValue();
    this.savingPassword.set(true);
    this.account.changePassword(current, next).subscribe({
      next: () => {
        this.savingPassword.set(false);
        this.password.reset();
        this.flash('Mot de passe modifié. Vos autres appareils ont été oubliés.');
      },
      error: (e: { message?: string }) => {
        this.savingPassword.set(false);
        this.passwordError.set(e?.message ?? 'Impossible de changer le mot de passe.');
      },
    });
  }

  protected forget(id: string) {
    this.account.forget(id).subscribe(() => this.flash('Appareil oublié.'));
  }

  protected forgetAll() {
    this.account.forgetAll().subscribe(() => this.flash('Tous vos autres appareils ont été oubliés.'));
  }

  protected go(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  protected invalid(name: string) {
    const c = this.form.get(name);
    return !!c && c.invalid && c.touched;
  }

  private flash(text: string) {
    this.toast.set(text);
    setTimeout(() => this.toast.set(''), 3500);
  }
}
