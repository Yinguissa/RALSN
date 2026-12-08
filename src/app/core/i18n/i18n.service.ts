import { DOCUMENT } from '@angular/common';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { EN } from './en';
import { FR, TranslationKey } from './fr';

export type Lang = 'fr' | 'en';

export const LANGS: { id: Lang; label: string; name: string }[] = [
  { id: 'fr', label: 'FR', name: 'Français' },
  { id: 'en', label: 'EN', name: 'English' },
];

const STORAGE_KEY = 'ralsn.lang';
const DICTIONARIES: Record<Lang, Record<TranslationKey, string>> = { fr: FR, en: EN };

// Langue du site public. Le choix est gardé dans le navigateur.
// Dans un gabarit : {{ 'nav.join' | t }}. Dans le code : i18n.t('nav.join').
@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly document = inject(DOCUMENT);
  readonly lang = signal<Lang>(initialLang());

  /** Code de langue pour les pipes date et number. */
  readonly locale = computed(() => (this.lang() === 'fr' ? 'fr' : 'en'));

  constructor() {
    effect(() => {
      this.document.documentElement.lang = this.lang();
      localStorage.setItem(STORAGE_KEY, this.lang());
    });
  }

  set(lang: Lang): void {
    this.lang.set(lang);
  }

  t(key: TranslationKey, params?: Record<string, string | number>): string {
    const text = DICTIONARIES[this.lang()][key] ?? FR[key] ?? key;
    return params ? text.replace(/\{(\w+)\}/g, (_, name: string) => String(params[name] ?? '')) : text;
  }

  /** Choisit la version d'un texte saisi en deux langues (Back-office > Apparence). */
  pick(text: { fr: string; en: string }): string {
    return (this.lang() === 'en' && text.en.trim()) || text.fr;
  }
}

function initialLang(): Lang {
  const saved = localStorage.getItem(STORAGE_KEY);
  // Le français est la langue par défaut ; l'anglais se choisit avec le sélecteur.
  return saved === 'en' ? 'en' : 'fr';
}
