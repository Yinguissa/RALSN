// Regroupe des messages par jour (« Aujourd'hui », « Hier », « lundi 14 décembre »)
// et marque les messages qui suivent un autre du même auteur à moins de 5 minutes.

export interface Grouped<T> {
  label: string;
  items: { m: T; follow: boolean }[];
}

export function dayLabel(iso: string) {
  const d = new Date(iso);
  const key = d.toDateString();
  if (key === new Date().toDateString()) return "Aujourd'hui";
  if (key === new Date(Date.now() - 86_400_000).toDateString()) return 'Hier';
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return d.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    ...(sameYear ? {} : { year: 'numeric' }),
  });
}

export function byDay<T extends { at: string }>(list: T[], author: (m: T) => string): Grouped<T>[] {
  const out: Grouped<T>[] = [];
  let prev: T | null = null;
  for (const m of list) {
    const label = dayLabel(m.at);
    let g = out[out.length - 1];
    if (!g || g.label !== label) {
      g = { label, items: [] };
      out.push(g);
      prev = null;
    }
    const follow =
      !!prev &&
      author(prev) === author(m) &&
      new Date(m.at).getTime() - new Date(prev.at).getTime() < 5 * 60_000;
    g.items.push({ m, follow });
    prev = m;
  }
  return out;
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

export function hhmm(iso: string) {
  return new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

/** « 14:32 » aujourd'hui, « hier », sinon « 12 déc. ». */
export function shortWhen(iso: string) {
  const d = new Date(iso);
  if (d.toDateString() === new Date().toDateString()) return hhmm(iso);
  if (d.toDateString() === new Date(Date.now() - 86_400_000).toDateString()) return 'Hier';
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

const PALETTE = ['#0FA968', '#2563EB', '#B45309', '#7C3AED', '#0E7490', '#BE123C', '#4D7C0F', '#9333EA'];

/** Couleur d'avatar : celle du membre, sinon une couleur stable tirée du nom (comptes du back-office). */
export function avatarColor(name: string, color?: string) {
  if (color && color.toLowerCase() !== '#012a56') return color;
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return PALETTE[h % PALETTE.length];
}
