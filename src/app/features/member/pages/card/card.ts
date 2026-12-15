import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { CardData, cardFontsReady, cardPdf, download, drawBack, drawFront, loadImage } from '../../../../core/card/member-card';
import { SITE } from '../../../../core/config/site.config';
import { CATEGORY_LABELS } from '../../../../core/models/labels';
import { MemberCategory } from '../../../../core/models';
import { errorMessage, mediaUrl } from '../../../../core/services/api';
import { CardService, MemberCard } from '../../../../core/services/card.service';
import { injectCurrentMember } from '../../../../core/services/current-member';
import { MembersService } from '../../../../core/services/members.service';
import { Icon } from '../../../../shared/components';

// Ma carte de membre : le membre ajoute sa photo et télécharge sa carte (PDF prêt à imprimer, ou images).
@Component({
  selector: 'app-member-card-page',
  imports: [RouterLink, Icon],
  templateUrl: './card.html',
  styleUrl: './card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberCardPage {
  private readonly cards = inject(CardService);
  private readonly members = inject(MembersService);
  private readonly document = inject(DOCUMENT);
  protected readonly member = injectCurrentMember();

  protected readonly card = signal<MemberCard | null>(null);
  protected readonly front = signal('');
  protected readonly back = signal('');
  protected readonly flipped = signal(false);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly uploading = signal(false);
  protected readonly photoError = signal('');
  protected readonly dragging = signal(false);
  protected readonly done = signal('');

  protected readonly hasPhoto = computed(() => !!this.card()?.photo);
  private faces: HTMLCanvasElement[] = [];
  private photoUrl = '';

  constructor() {
    inject(DestroyRef).onDestroy(() => this.photoUrl && URL.revokeObjectURL(this.photoUrl));
    this.load();
  }

  private async load() {
    this.loading.set(true);
    this.error.set('');
    try {
      const card = await firstValueFrom(this.cards.mine());
      this.card.set(card);
      await this.render(card);
    } catch (e) {
      this.error.set(errorMessage(e, 'Impossible de préparer votre carte pour le moment.'));
    } finally {
      this.loading.set(false);
    }
  }

  private async render(card: MemberCard) {
    await cardFontsReady();
    const [photo, logo] = await Promise.all([this.loadPhoto(card), loadImage('/images/logo-ralsn.png')]);
    const css = getComputedStyle(this.document.documentElement);
    const v = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
    const url = `${location.origin}/verifier/${card.verifyCode}`;
    const data: CardData = {
      firstName: card.firstName,
      lastName: card.lastName,
      title: card.title,
      organization: card.organization,
      country: card.country,
      category: CATEGORY_LABELS[card.category as MemberCategory] ?? card.category,
      number: card.number,
      joinedYear: new Date(card.joinedAt).getFullYear(),
      validYear: card.validYear,
      verifyUrl: url,
      verifyLabel: url.replace(/^https?:\/\//, ''),
      networkName: SITE.name,
      photo,
      logo,
      colors: {
        primary: v('--forest', '#0b3b26'),
        deep: v('--forest-deep', '#072818'),
        accent: v('--laurel', '#c9a43a'),
        accentLight: v('--laurel-light', '#e6c766'),
      },
    };
    this.faces = [drawFront(data), drawBack(data)];
    this.front.set(this.faces[0].toDataURL('image/png'));
    this.back.set(this.faces[1].toDataURL('image/png'));
  }

  /** Photo par l'API (dessinable sans restriction) ; à défaut, l'adresse publique. */
  private async loadPhoto(card: MemberCard) {
    if (!card.photo) return null;
    try {
      const blob = await firstValueFrom(this.cards.photo());
      if (this.photoUrl) URL.revokeObjectURL(this.photoUrl);
      this.photoUrl = URL.createObjectURL(blob);
      return await loadImage(this.photoUrl);
    } catch {
      return loadImage(mediaUrl(card.photo)!, true);
    }
  }

  // --- Photo ---

  protected onFile(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (file) this.readPhoto(file);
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
    if (file.size > 15 * 1024 * 1024) {
      this.photoError.set('La photo doit faire moins de 15 Mo.');
      return;
    }
    // Recadrée en portrait 4:5 (480 × 600), un peu vers le haut : c'est là qu'est le visage.
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(img.src);
      const W = 480;
      const H = 600;
      const target = W / H;
      let sw = img.width;
      let sh = img.height;
      if (sw / sh > target) sw = sh * target;
      else sh = sw / target;
      const sx = (img.width - sw) / 2;
      const sy = (img.height - sh) * 0.3;
      const c = this.document.createElement('canvas');
      c.width = W;
      c.height = H;
      c.getContext('2d')!.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
      this.savePhoto(c.toDataURL('image/jpeg', 0.9));
    };
    img.onerror = () => this.photoError.set('Cette image ne peut pas être lue.');
    img.src = URL.createObjectURL(file);
  }

  private savePhoto(dataUrl: string) {
    const id = this.member().id;
    if (!id) return;
    this.uploading.set(true);
    this.members.update(id, { photo: dataUrl }).subscribe({
      next: async () => {
        this.uploading.set(false);
        this.flash('Photo enregistrée. Votre carte est à jour.');
        await this.load();
      },
      error: (e) => {
        this.uploading.set(false);
        this.photoError.set(errorMessage(e, "La photo n'a pas pu être enregistrée."));
      },
    });
  }

  // --- Téléchargements ---

  private fileName(ext: string, face = '') {
    const c = this.card();
    const name = c ? `${c.firstName}-${c.lastName}`.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9-]+/g, '-') : 'membre';
    return `Carte-RALSN-${name}${face}.${ext}`;
  }

  protected downloadPdf() {
    if (!this.faces.length) return;
    download(cardPdf(this.faces), this.fileName('pdf'));
    this.flash('PDF téléchargé. Imprimez-le à 100 % (taille réelle) pour obtenir le format carte bancaire.');
  }

  protected downloadPng(index: 0 | 1) {
    const face = this.faces[index];
    if (!face) return;
    face.toBlob((blob) => blob && download(blob, this.fileName('png', index ? '-verso' : '-recto')), 'image/png');
  }

  private flash(text: string) {
    this.done.set(text);
    setTimeout(() => this.done.set(''), 6000);
  }
}
