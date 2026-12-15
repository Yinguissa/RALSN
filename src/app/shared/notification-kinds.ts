// Apparence de chaque type de notification : icône, couleur, libellé du filtre.

export interface NotifKind {
  icon: string;
  tone: 'green' | 'gold' | 'blue' | 'red' | 'violet' | 'ink';
  label: string;
}

const KINDS: Record<string, NotifKind> = {
  ACTUALITE: { icon: 'megaphone', tone: 'blue', label: 'Actualités' },
  EVENEMENT: { icon: 'calendar', tone: 'green', label: 'Événements' },
  ANNULATION: { icon: 'close', tone: 'red', label: 'Événements' },
  DOCUMENT: { icon: 'file', tone: 'violet', label: 'Documents' },
  GALERIE: { icon: 'image', tone: 'gold', label: 'Galerie' },
  PARTENAIRE: { icon: 'handshake', tone: 'gold', label: 'Réseau' },
  COMMISSION: { icon: 'chat', tone: 'green', label: 'Commissions' },
  COTISATION: { icon: 'card', tone: 'ink', label: 'Cotisation' },
  INFO: { icon: 'info', tone: 'blue', label: 'Informations' },
  SUPPORT: { icon: 'chat', tone: 'violet', label: 'Support' },
};

const OTHER: NotifKind = { icon: 'bell', tone: 'ink', label: 'Autres' };

export function notifKind(type?: string): NotifKind {
  return (type && KINDS[type.toUpperCase()]) || OTHER;
}
