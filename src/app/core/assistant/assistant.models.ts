// Ce que l'assistant affiche. Avec le backend, POST /api/assistant devra renvoyer un AssistantReply.

export interface AssistantLink {
  label: string;
  url: string;
  fragment?: string;
  queryParams?: Record<string, string>;
  /** Lien externe (mailto:, https:). */
  external?: boolean;
  primary?: boolean;
}

export interface AssistantCard {
  title: string;
  meta: string;
  url: string;
  icon: string;
  /** Petite étiquette à droite : « Membres », « Complet »... */
  tag?: string;
}

export interface AssistantReply {
  /** Sujet reconnu, utile pour les statistiques et les suggestions. */
  topic: string;
  /** Faux quand l'assistant n'a rien trouvé de précis. */
  matched: boolean;
  paragraphs: string[];
  bullets?: string[];
  cards?: AssistantCard[];
  links?: AssistantLink[];
  suggestions?: string[];
}

export interface ChatMessage {
  id: string;
  from: 'user' | 'bot';
  at: string;
  text?: string;
  reply?: AssistantReply;
  feedback?: 'up' | 'down';
}
