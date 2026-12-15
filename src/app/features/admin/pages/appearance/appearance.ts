import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { UpperCasePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PUBLIC_NAV } from '../../../../core/config/navigation';
import { SITE } from '../../../../core/config/site.config';
import { EN } from '../../../../core/i18n/en';
import { FR, TranslationKey } from '../../../../core/i18n/fr';
import {
  AppearanceService,
  AppearanceSettings,
  DEFAULT_APPEARANCE,
  Localized,
  THEMES,
  ThemeId,
  themeVars,
} from '../../../../core/services/appearance.service';
import { Icon } from '../../../../shared/components';
import { errorMessage, mediaUrl } from '../../../../core/services/api';

type Lang = 'fr' | 'en';

// Apparence du site public : couleurs, bandeau, navigation, pied de page, animations.
// Les changements restent un brouillon, visible dans l'aperçu, jusqu'à « Enregistrer ».
@Component({
  selector: 'app-appearance-page',
  imports: [RouterLink, Icon, UpperCasePipe],
  templateUrl: './appearance.html',
  styleUrl: './appearance.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppearancePage {
  private readonly service = inject(AppearanceService);

  protected readonly site = SITE;
  protected readonly themes = THEMES;
  protected readonly navLinks = PUBLIC_NAV;
  protected readonly langs: Lang[] = ['fr', 'en'];

  protected readonly draft = signal<AppearanceSettings>(structuredClone(this.service.settings()));
  protected readonly dirty = computed(() => JSON.stringify(this.draft()) !== JSON.stringify(this.service.settings()));
  protected readonly saved = signal(false);

  protected readonly previewLang = signal<Lang>('fr');
  protected readonly previewDevice = signal<'desktop' | 'mobile'>('desktop');
  protected readonly previewVars = computed(() => themeVars(this.draft()));
  protected readonly previewNav = computed(() =>
    this.navLinks.filter((l) => !this.draft().header.hiddenLinks.includes(l.link)),
  );
  protected readonly presLang = signal<Lang>('fr');
  /** Ce qui manque pour que le mot du président apparaisse sur l'accueil (vide = visible). */
  protected readonly presMissing = computed(() => {
    const p = this.draft().president;
    const missing: string[] = [];
    if (!p.name.trim()) missing.push('le nom du président');
    if (!p.quote.fr.trim() && !p.text.fr.trim()) missing.push('la phrase mise en avant ou le texte (en français)');
    return missing;
  });
  protected readonly uploading = signal(false);
  protected readonly photoError = signal('');
  protected readonly media = mediaUrl;

  /** Envoie la photo tout de suite ; elle ne remplace celle du site qu'à l'enregistrement. */
  protected onPhoto(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    this.photoError.set('');
    if (!/^image\/(jpeg|png)$/.test(file.type)) {
      this.photoError.set('Choisissez une photo JPEG ou PNG.');
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      this.photoError.set('La photo dépasse 25 Mo.');
      return;
    }
    this.uploading.set(true);
    this.service.uploadPresidentPhoto(file).subscribe({
      next: (photo) => {
        this.uploading.set(false);
        this.set('president.photo', photo);
      },
      error: (e) => {
        this.uploading.set(false);
        this.photoError.set(errorMessage(e, "La photo n'a pas pu être envoyée."));
      },
    });
  }

  protected readonly rays = Array.from({ length: 32 }, (_, i) => i * 11.25);

  /** Modifie une valeur du brouillon à partir de son chemin, par exemple « announce.text.fr ». */
  protected set(path: string, value: unknown): void {
    this.saved.set(false);
    this.draft.update((current) => {
      const next = structuredClone(current);
      const keys = path.split('.');
      let target: Record<string, unknown> = next as unknown as Record<string, unknown>;
      for (const key of keys.slice(0, -1)) target = target[key] as Record<string, unknown>;
      target[keys[keys.length - 1]] = value;
      return next;
    });
  }

  protected value(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  protected checked(event: Event): boolean {
    return (event.target as HTMLInputElement).checked;
  }

  protected setTheme(id: ThemeId): void {
    this.set('theme', id);
  }

  protected toggleLink(link: string, visible: boolean): void {
    const hidden = this.draft().header.hiddenLinks.filter((l) => l !== link);
    this.set('header.hiddenLinks', visible ? hidden : [...hidden, link]);
  }

  /** Texte de l'aperçu dans la langue choisie au-dessus de l'aperçu. */
  protected pick(text: Localized): string {
    return (this.previewLang() === 'en' && text.en.trim()) || text.fr;
  }

  protected label(key: TranslationKey): string {
    return (this.previewLang() === 'en' ? EN : FR)[key];
  }

  protected save(): void {
    this.service.save(this.draft()).subscribe(() => this.saved.set(true));
  }

  protected cancel(): void {
    this.draft.set(structuredClone(this.service.settings()));
  }

  protected restoreDefaults(): void {
    this.saved.set(false);
    this.draft.set(structuredClone(DEFAULT_APPEARANCE));
  }
}
