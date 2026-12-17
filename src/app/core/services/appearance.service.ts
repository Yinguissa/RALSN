import { DOCUMENT } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable, effect, inject, signal } from '@angular/core';
import { EN } from '../i18n/en';
import { FR } from '../i18n/fr';
import { api } from './api';
import { readStore, writeStore } from './mock-api';

// Apparence du site public, réglée dans Back-office > Apparence.
// Lu sur GET /api/appearance au démarrage (copie locale pour un affichage immédiat), enregistré par PUT /api/admin/appearance.

export interface Localized {
  fr: string;
  en: string;
}

export type ThemeId = 'ralsn' | 'foret' | 'nuit' | 'terre' | 'perso';

export interface AppearanceSettings {
  theme: ThemeId;
  /** Couleurs libres, utilisées seulement avec le thème « perso ». */
  custom: { primary: string; accent: string };
  announce: { enabled: boolean; text: Localized; linkLabel: Localized; link: string };
  header: {
    ctaLabel: Localized;
    showLogin: boolean;
    showProgress: boolean;
    showLangSwitch: boolean;
    /** Liens de navigation masqués (chemins). */
    hiddenLinks: string[];
  };
  footer: {
    headline: Localized;
    showCounter: boolean;
    showRays: boolean;
    socials: { linkedin: string; x: string; youtube: string };
  };
  president: PresidentWord;
  contact: ContactInfo;
  motion: boolean;
}

/** Coordonnées du secrétariat : page Contact et pied de page. Un champ vide n'est pas affiché. */
export interface ContactInfo {
  email: string;
  phone: string;
  whatsapp: string;
  address: Localized;
  hours: Localized;
}

/** Mot du président, sur la page d'accueil. Caché tant que le nom et le texte sont vides. */
export interface PresidentWord {
  enabled: boolean;
  title: Localized;
  quote: Localized;
  /** Texte affiché d'emblée. Paragraphes séparés par une ligne vide. */
  text: Localized;
  /** Suite, dévoilée par « Lire la suite ». */
  more: Localized;
  name: string;
  role: Localized;
  photo: PresidentPhoto | null;
}

export interface PresidentPhoto {
  url: string;
  thumb: string;
  width: number;
  height: number;
}

export interface ThemePreset {
  id: ThemeId;
  name: string;
  primary: string;
  accent: string;
}

export const THEMES: ThemePreset[] = [
  { id: 'ralsn', name: 'Couleurs du logo', primary: '#012a56', accent: '#03a482' },
  { id: 'foret', name: 'Vert et or', primary: '#0b3b26', accent: '#c9a43a' },
  { id: 'nuit', name: 'Bleu nuit et or', primary: '#132a4a', accent: '#d4a93c' },
  { id: 'terre', name: 'Terre et sable', primary: '#4a2616', accent: '#d39a3a' },
];

export const DEFAULT_APPEARANCE: AppearanceSettings = {
  theme: 'ralsn',
  custom: { primary: '#012a56', accent: '#03a482' },
  announce: {
    enabled: true,
    text: { fr: FR['announce.text'], en: EN['announce.text'] },
    linkLabel: { fr: FR['announce.link'], en: EN['announce.link'] },
    link: '/evenements/lancement-officiel-2027',
  },
  header: {
    ctaLabel: { fr: FR['nav.join'], en: EN['nav.join'] },
    showLogin: true,
    showProgress: true,
    showLangSwitch: true,
    hiddenLinks: [],
  },
  footer: {
    headline: { fr: FR['footer.headline'], en: EN['footer.headline'] },
    showCounter: true,
    showRays: true,
    socials: { linkedin: '#', x: '#', youtube: '#' },
  },
  president: {
    enabled: true,
    title: { fr: 'Le mot du Président', en: 'A word from the President' },
    quote: { fr: '', en: '' },
    text: { fr: '', en: '' },
    more: { fr: '', en: '' },
    name: '',
    role: { fr: 'Président du RALSN', en: 'President of RALSN' },
    photo: null,
  },
  contact: {
    email: 'contact@ralsn.org',
    phone: '',
    whatsapp: '',
    address: { fr: '', en: '' },
    hours: { fr: '', en: '' },
  },
  motion: true,
};

const STORAGE_KEY = 'ralsn.appearance';

@Injectable({ providedIn: 'root' })
export class AppearanceService {
  private readonly document = inject(DOCUMENT);
  private readonly http = inject(HttpClient);
  private readonly store = signal<AppearanceSettings>(merge(readStore(STORAGE_KEY, {})));

  readonly settings = this.store.asReadonly();

  constructor() {
    this.http.get<Partial<AppearanceSettings>>(api('/appearance')).subscribe({
      next: (saved) => {
        const merged = merge(saved);
        this.store.set(merged);
        writeStore(STORAGE_KEY, merged);
      },
      error: () => undefined,
    });
    // Les couleurs sont des variables CSS : tout le site suit sans recompiler.
    effect(() => {
      const root = this.document.documentElement;
      for (const [name, value] of Object.entries(themeVars(this.store()))) {
        root.style.setProperty(name, value);
      }
      root.classList.toggle('no-motion', !this.store().motion);
    });
  }

  save(settings: AppearanceSettings) {
    this.store.set(structuredClone(settings));
    writeStore(STORAGE_KEY, settings);
    return this.http.put<{ ok: boolean }>(api('/admin/appearance'), settings);
  }

  /** Envoie la photo du président ; elle n'est utilisée qu'une fois l'apparence enregistrée. */
  uploadPresidentPhoto(file: File) {
    const data = new FormData();
    data.append('file', file, file.name);
    return this.http.post<PresidentPhoto>(api('/admin/appearance/president-photo'), data);
  }

  reset() {
    return this.save(DEFAULT_APPEARANCE);
  }
}

/** Variables CSS d'un réglage. Sert aussi à l'aperçu du back-office. */
export function themeVars(s: AppearanceSettings): Record<string, string> {
  const preset = THEMES.find((t) => t.id === s.theme);
  const primary = preset?.primary ?? s.custom.primary;
  const accent = preset?.accent ?? s.custom.accent;
  return {
    '--forest': primary,
    '--forest-deep': mix(primary, '#000000', 0.35),
    '--forest-line': mix(primary, '#ffffff', 0.15),
    '--leaf': mix(primary, '#ffffff', 0.35),
    '--laurel': accent,
    '--laurel-light': mix(accent, '#ffffff', 0.3),
    '--laurel-soft': mix(accent, '#ffffff', 0.85),
    // Le vert des badges, liens et réussites suit la couleur d'accent.
    '--green': accent,
    '--green-text': mix(accent, '#000000', 0.25),
    '--green-soft': mix(accent, '#ffffff', 0.87),
    '--status-ok-bg': mix(accent, '#ffffff', 0.87),
    '--status-ok-fg': mix(accent, '#000000', 0.38),
  };
}

/** Mélange deux couleurs hexadécimales : ratio 0 renvoie a, ratio 1 renvoie b. */
function mix(a: string, b: string, ratio: number): string {
  const pa = parseHex(a);
  const pb = parseHex(b);
  return '#' + pa.map((c, i) => Math.round(c + (pb[i] - c) * ratio).toString(16).padStart(2, '0')).join('');
}

function parseHex(hex: string): number[] {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h.padEnd(6, '0');
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) || 0);
}

/** Complète un réglage enregistré avec les valeurs par défaut (utile quand on ajoute une option). */
function merge(saved: Partial<AppearanceSettings>): AppearanceSettings {
  const d = structuredClone(DEFAULT_APPEARANCE);
  saved = pruneEmpty(saved) as Partial<AppearanceSettings>;
  // L'ancien thème par défaut (« Vert et or », avant le nouveau logo) passe aux couleurs du logo.
  if (saved.theme === 'foret') saved = { ...saved, theme: 'ralsn' };
  return {
    ...d,
    ...saved,
    custom: { ...d.custom, ...saved.custom },
    announce: { ...d.announce, ...saved.announce },
    header: { ...d.header, ...saved.header },
    footer: { ...d.footer, ...saved.footer, socials: { ...d.footer.socials, ...saved.footer?.socials } },
    president: {
      ...d.president,
      ...saved.president,
      title: { ...d.president.title, ...saved.president?.title },
      quote: { ...d.president.quote, ...saved.president?.quote },
      text: { ...d.president.text, ...saved.president?.text },
      more: { ...d.president.more, ...saved.president?.more },
      role: { ...d.president.role, ...saved.president?.role },
      photo: saved.president?.photo?.url ? saved.president.photo : null,
    },
    contact: {
      ...d.contact,
      ...saved.contact,
      address: { ...d.contact.address, ...saved.contact?.address },
      hours: { ...d.contact.hours, ...saved.contact?.hours },
    },
  };
}

/** Retire les textes vides (« fr »: "") pour garder les textes par défaut du site. */
function pruneEmpty(value: unknown): unknown {
  if (Array.isArray(value)) return value;
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      const pruned = pruneEmpty(v);
      if (pruned !== '' && pruned !== undefined && !(pruned && typeof pruned === 'object' && !Array.isArray(pruned) && Object.keys(pruned).length === 0)) {
        out[k] = pruned;
      }
    }
    return out;
  }
  return value;
}
