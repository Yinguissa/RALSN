import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { I18nService } from '../../../../core/i18n';
import { errorMessage } from '../../../../core/services/api';
import { AppearanceService } from '../../../../core/services/appearance.service';
import { ContentService } from '../../../../core/services/content.service';
import { Icon } from '../../../../shared/components';
import { Reveal } from '../../../../shared/directives';

type Subject = { id: string; fr: string; en: string; icon: string };

const SUBJECTS: Subject[] = [
  { id: 'question', fr: 'Question générale', en: 'General question', icon: 'chat' },
  { id: 'adhesion', fr: 'Adhésion', en: 'Membership', icon: 'users' },
  { id: 'partenariat', fr: 'Partenariat', en: 'Partnership', icon: 'handshake' },
  { id: 'presse', fr: 'Presse', en: 'Press', icon: 'megaphone' },
  { id: 'autre', fr: 'Autre', en: 'Other', icon: 'info' },
];

const TXT = {
  fr: {
    crumb: 'Accueil',
    eyebrow: 'Contact',
    title: 'Écrire au secrétariat',
    lead: "Une question sur le réseau, une adhésion, un partenariat ? Écrivez-nous, le secrétariat vous répond personnellement.",
    delay: 'Réponse sous 5 jours ouvrés',
    formTitle: 'Nous écrire',
    subject: 'Objet de votre message',
    name: 'Nom et prénom',
    email: 'E-mail',
    message: 'Votre message',
    placeholder: 'Présentez-vous en quelques mots et dites-nous comment nous pouvons vous aider.',
    required: 'obligatoire',
    errName: 'Indiquez votre nom.',
    errEmail: 'Indiquez une adresse e-mail valide.',
    errBody: 'Votre message est un peu court (10 caractères au moins).',
    privacy: 'Vos coordonnées servent uniquement à vous répondre. Elles ne sont jamais partagées.',
    send: 'Envoyer le message',
    sending: 'Envoi…',
    sentTitle: 'Message envoyé',
    sentText: 'Merci {name}. Le secrétariat a bien reçu votre message et vous répondra à {email}.',
    another: 'Écrire un autre message',
    coords: 'Coordonnées',
    address: 'Adresse',
    phone: 'Téléphone',
    hours: 'Horaires',
    copy: 'Copier',
    copied: 'Copié',
    board: 'Le bureau',
    shortcuts: 'Vous venez pour…',
    join: 'Devenir membre',
    joinText: 'Déposez votre demande d’adhésion en ligne.',
    partner: 'Devenir partenaire',
    partnerText: 'Soutenez le réseau et ses commissions.',
  },
  en: {
    crumb: 'Home',
    eyebrow: 'Contact',
    title: 'Write to the secretariat',
    lead: 'A question about the network, membership or a partnership? Write to us and the secretariat will reply personally.',
    delay: 'Reply within 5 working days',
    formTitle: 'Send us a message',
    subject: 'What is it about?',
    name: 'Full name',
    email: 'E-mail',
    message: 'Your message',
    placeholder: 'Introduce yourself in a few words and tell us how we can help.',
    required: 'required',
    errName: 'Please enter your name.',
    errEmail: 'Please enter a valid e-mail address.',
    errBody: 'Your message is a little short (at least 10 characters).',
    privacy: 'Your details are only used to reply to you. They are never shared.',
    send: 'Send message',
    sending: 'Sending…',
    sentTitle: 'Message sent',
    sentText: 'Thank you {name}. The secretariat has received your message and will reply to {email}.',
    another: 'Write another message',
    coords: 'Contact details',
    address: 'Address',
    phone: 'Phone',
    hours: 'Opening hours',
    copy: 'Copy',
    copied: 'Copied',
    board: 'The board',
    shortcuts: 'You are here to…',
    join: 'Become a member',
    joinText: 'Submit your membership application online.',
    partner: 'Become a partner',
    partnerText: 'Support the network and its committees.',
  },
};

// Page Contact : formulaire (enregistré + envoyé au secrétariat par e-mail) et coordonnées,
// réglées dans Back-office > Apparence > Coordonnées.
@Component({
  selector: 'app-contact-page',
  imports: [ReactiveFormsModule, RouterLink, Icon, Reveal],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactPage {
  private readonly content = inject(ContentService);
  private readonly i18n = inject(I18nService);
  private readonly look = inject(AppearanceService).settings;
  private readonly board = toSignal(this.content.board(), { initialValue: [] });

  protected readonly subjects = SUBJECTS;
  protected readonly en = computed(() => this.i18n.lang() === 'en');
  protected readonly t = computed(() => TXT[this.en() ? 'en' : 'fr']);

  protected readonly sent = signal(false);
  protected readonly sending = signal(false);
  protected readonly error = signal('');
  protected readonly copied = signal(false);
  protected readonly sentTo = signal({ name: '', email: '' });

  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(150)]],
    email: ['', [Validators.required, Validators.email]],
    subject: [this.initialSubject()],
    body: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(5000)]],
    /** Piège à robots : champ invisible pour un humain. */
    website: [''],
  });
  private readonly body = toSignal(this.form.controls.body.valueChanges, { initialValue: '' });
  protected readonly bodyLength = computed(() => this.body().length);

  /** Coordonnées dans la langue du visiteur ; les champs vides ne sont pas affichés. */
  protected readonly coords = computed(() => {
    const c = this.look().contact;
    const pick = (fr: string, en: string) => ((this.en() && en.trim()) || fr).trim();
    return {
      email: c.email.trim(),
      phone: c.phone.trim(),
      tel: c.phone.replace(/[^\d+]/g, ''),
      whatsapp: c.whatsapp.replace(/\D/g, ''),
      address: pick(c.address.fr, c.address.en),
      hours: pick(c.hours.fr, c.hours.en),
    };
  });

  /** Membres du bureau dont le poste est pourvu. */
  protected readonly seats = computed(() => this.board().filter((s) => s.holder?.trim()).slice(0, 6));

  protected label(s: Subject) {
    return this.en() ? s.en : s.fr;
  }

  protected initials(name: string) {
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('');
  }

  protected invalid(name: 'name' | 'email' | 'body') {
    const c = this.form.controls[name];
    return c.touched && c.invalid;
  }

  protected async copyEmail() {
    try {
      await navigator.clipboard.writeText(this.coords().email);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    } catch {
      // presse-papiers indisponible : le lien mailto reste utilisable
    }
  }

  protected submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.sentTo.set({ name: v.name.trim().split(/\s+/)[0], email: v.email.trim() });
    if (v.website) {
      this.sent.set(true); // robot : on fait comme si, sans rien envoyer
      return;
    }
    const subject = SUBJECTS.find((s) => s.id === v.subject) ?? SUBJECTS[0];
    this.sending.set(true);
    this.error.set('');
    this.content.sendContact({ name: v.name.trim(), email: v.email.trim(), subject: subject.fr, body: v.body.trim() }).subscribe({
      next: () => {
        this.sending.set(false);
        this.sent.set(true);
        // La carte rétrécit : on garde la confirmation sous les yeux.
        setTimeout(() => document.querySelector('.ct-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
      },
      error: (e) => {
        this.sending.set(false);
        this.error.set(errorMessage(e));
      },
    });
  }

  protected again() {
    this.form.reset({ subject: this.form.controls.subject.value });
    this.sent.set(false);
  }

  private initialSubject() {
    const q = inject(ActivatedRoute).snapshot.queryParamMap.get('objet');
    return SUBJECTS.some((s) => s.id === q) ? q! : 'question';
  }
}
