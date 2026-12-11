import { SITE } from '../config/site.config';
import { BOARD, KEY_FIGURES, NEWS, PARTNERS, RESOURCES } from '../data/content.data';
import { EVENTS } from '../data/events.data';
import { POLES } from '../data/poles.data';
import { CATEGORY_DETAILS, CATEGORY_LABELS } from '../models/labels';
import { EventItem, Pole } from '../models';
import { AssistantCard, AssistantReply } from './assistant.models';

// Moteur de réponses de l'assistant, sans serveur ni IA externe.
// Il reconnaît le sujet de la question puis répond avec les données du site
// (commissions, événements, actualités, ressources, bureau...). Les réponses suivent
// donc automatiquement toute modification de ces données.
// Avec le backend, ce fichier sera remplacé par l'appel POST /api/assistant.

type Lang = 'fr' | 'en';

interface Ctx {
  q: string;
  tokens: string[];
  lang: Lang;
  now: number;
  L: (fr: string, en: string) => string;
}

interface Intent {
  id: string;
  keywords: string[];
  build: (ctx: Ctx) => AssistantReply;
}

// ---------------------------------------------------------------------------
// Texte : minuscules, sans accents ni ponctuation, mots vides retirés.

const STOPWORDS = new Set(
  (
    'le la les l un une des de du d au aux a et ou en dans sur pour par avec sans ce cet cette ces se sa son ses ' +
    'je tu il elle on nous vous ils elles me te moi toi y est sont etre ai as avons avez ont fait faire peut puis ' +
    'quel quelle quels quelles qui que quoi qu comment ou combien pourquoi est-ce ne pas plus tres bien ' +
    'svp stp merci-de mon ma mes votre vos notre nos leur leurs c j m n s t vers chez ' +
    'the a an of to in on for and or is are be do does how what which who when where can i you we my your it'
  ).split(' '),
);

/** Mots trop courants dans les titres pour désigner un élément précis. */
const GENERIC = new Set(
  'sante numerique numeriques reseau pole poles evenement evenements africain africaine leaders responsable responsables premier premiere session'.split(' '),
);

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’'`]/g, ' ')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(text: string): string[] {
  return normalize(text)
    .split(/[\s-]+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

function distance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 1) return 2;
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
}

/** 1 si le mot est présent, 0,75 pour une variante proche (pluriel, faute de frappe), sinon 0. */
function wordScore(tokens: string[], word: string): number {
  let best = 0;
  for (const t of tokens) {
    if (t === word) return 1;
    if (word.length >= 4 && (t.startsWith(word) || word.startsWith(t)) && t.length >= 4) best = Math.max(best, 0.85);
    else if (word.length >= 5 && distance(t, word) <= 1) best = Math.max(best, 0.75);
  }
  return best;
}

function keywordScore(ctx: Ctx, keyword: string): number {
  const k = normalize(keyword);
  if (k.includes(' ')) return ctx.q.includes(k) ? 3 : 0;
  return wordScore(ctx.tokens, k) * 2;
}

/** Ressemblance entre la question et un élément (titre, thèmes...). */
function entityScore(ctx: Ctx, ...texts: string[]): number {
  const words = new Set(texts.flatMap((t) => tokenize(t)).filter((w) => w.length >= 4 && !GENERIC.has(w)));
  let score = 0;
  for (const w of words) score += wordScore(ctx.tokens, w);
  return score;
}

function best<T>(ctx: Ctx, items: T[], texts: (item: T) => string[], min = 1): T | null {
  let top: T | null = null;
  let topScore = min - 0.01;
  for (const item of items) {
    const s = entityScore(ctx, ...texts(item));
    if (s > topScore) {
      top = item;
      topScore = s;
    }
  }
  return top;
}

// ---------------------------------------------------------------------------
// Mise en forme

function date(iso: string, lang: Lang): string {
  return new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));
}

function known(value: string): boolean {
  return !!value && !value.includes('[');
}

function upcoming(now: number): EventItem[] {
  return EVENTS.filter((e) => new Date(e.date).getTime() >= now).sort((a, b) => a.date.localeCompare(b.date));
}

function eventCard(e: EventItem, ctx: Ctx): AssistantCard {
  const place = known(e.place) ? e.place : ctx.L('Lieu à confirmer', 'Venue to be confirmed');
  const full = e.registered >= e.seats;
  return {
    title: e.title,
    meta: `${date(e.date, ctx.lang)} · ${e.time} · ${place}`,
    url: `/evenements/${e.slug}`,
    icon: 'calendar',
    tag: full ? ctx.L('Complet', 'Full') : e.membersOnly ? ctx.L('Membres', 'Members') : undefined,
  };
}

function poleCard(p: Pole, ctx: Ctx): AssistantCard {
  return {
    title: p.name,
    meta: ctx.L(`${p.membersCount} membres · ${p.themes.slice(0, 2).join(', ')}`, `${p.membersCount} members · ${p.themes.slice(0, 2).join(', ')}`),
    url: `/commissions/${p.slug}`,
    icon: p.icon,
  };
}

// ---------------------------------------------------------------------------
// Sujets reconnus

const INTENTS: Intent[] = [
  {
    id: 'salutation',
    keywords: ['bonjour', 'bonsoir', 'salut', 'hello', 'hi', 'hey', 'coucou', 'salam'],
    build: ({ L }) => ({
      topic: 'salutation',
      matched: true,
      paragraphs: [
        L(
          `Bonjour ! Je suis l'assistant du ${SITE.shortName}. Je réponds à partir des contenus du site : adhésion, commissions, événements, galerie, bureau, documents.`,
          `Hello! I'm the ${SITE.shortName} assistant. I answer from the website content: membership, committees, events, gallery, board, documents.`,
        ),
        L('Que voulez-vous savoir ?', 'What would you like to know?'),
      ],
      suggestions: [L('Comment adhérer ?', 'How do I join?'), L('Prochains événements', 'Upcoming events'), L("C'est quoi le RALSN ?", 'What is RALSN?')],
    }),
  },
  {
    id: 'merci',
    keywords: ['merci', 'thanks', 'thank', 'parfait', 'super', 'genial', 'ok merci', 'au revoir', 'bye'],
    build: ({ L }) => ({
      topic: 'merci',
      matched: true,
      paragraphs: [L('Avec plaisir. Je reste là si vous avez une autre question.', "You're welcome. I'm here if you have another question.")],
      suggestions: [L('Prochains événements', 'Upcoming events'), L('Contacter le secrétariat', 'Contact the secretariat')],
    }),
  },
  {
    id: 'reseau',
    keywords: ['ralsn', 'reseau', 'network', 'mission', 'objectif', 'objectifs', 'qui etes', 'c est quoi', 'what is', 'about', 'presentation', 'association', 'histoire', 'creation', 'addis'],
    build: ({ L, lang }) => {
      const founding = NEWS.find((n) => n.slug === 'ag-constitutive-addis');
      return {
        topic: 'reseau',
        matched: true,
        paragraphs: [
          L(
            `Le ${SITE.shortName} (${SITE.name}) réunit les responsables nationaux de santé numérique des États membres de l'Union africaine.`,
            `${SITE.shortName} (African Network of Digital Health Leaders) brings together the national digital health leads of African Union member states.`,
          ),
          L(
            "Ils y partagent leurs expériences, coopèrent entre pays et parlent d'une seule voix aux partenaires techniques et financiers.",
            'They share experience, cooperate across countries and speak with one voice to technical and financial partners.',
          ),
          founding
            ? L(
                `Le réseau a été créé à Addis-Abeba, lors de l'assemblée générale constitutive du ${date('2026-11-19', lang)}.`,
                `The network was founded in Addis Ababa at the constituent general assembly on ${date('2026-11-19', lang)}.`,
              )
            : '',
        ].filter(Boolean),
        bullets: [
          L(`${KEY_FIGURES.countries} pays représentés sur ${SITE.memberGoal}`, `${KEY_FIGURES.countries} countries represented out of ${SITE.memberGoal}`),
          L(`${KEY_FIGURES.members} membres actifs`, `${KEY_FIGURES.members} active members`),
          L(`${POLES.length} commissions thématiques`, `${POLES.length} committees`),
          L(`${KEY_FIGURES.boardSeats} postes au bureau`, `${KEY_FIGURES.boardSeats} board seats`),
        ],
        links: [{ label: L('Découvrir le réseau', 'About the network'), url: '/le-reseau', primary: true }],
        suggestions: [L('Quelles sont les commissions ?', 'What are the committees?'), L('Qui compose le bureau ?', 'Who sits on the board?'), L('Comment adhérer ?', 'How do I join?')],
      };
    },
  },
  {
    id: 'chiffres',
    keywords: ['chiffres', 'combien de pays', 'combien de membres', 'nombre de pays', 'nombre de membres', 'statistiques', 'how many', 'pays membres', 'countries'],
    build: ({ L }) => ({
      topic: 'chiffres',
      matched: true,
      paragraphs: [L('Le réseau en chiffres :', 'The network in figures:')],
      bullets: [
        L(`${KEY_FIGURES.countries} pays représentés, objectif ${SITE.memberGoal} en ${SITE.year}`, `${KEY_FIGURES.countries} countries represented, goal of ${SITE.memberGoal} by ${SITE.year}`),
        L(`${KEY_FIGURES.members} membres actifs`, `${KEY_FIGURES.members} active members`),
        L(`${KEY_FIGURES.subRegions} sous-régions`, `${KEY_FIGURES.subRegions} sub-regions`),
        L(`${KEY_FIGURES.boardSeats} postes au bureau`, `${KEY_FIGURES.boardSeats} board seats`),
      ],
      links: [{ label: L('Rejoindre le réseau', 'Join the network'), url: '/adhesion', primary: true }],
      suggestions: [L('Comment adhérer ?', 'How do I join?'), L("C'est quoi le RALSN ?", 'What is RALSN?')],
    }),
  },
  {
    id: 'adhesion',
    keywords: ['adherer', 'adhesion', 'devenir membre', 'rejoindre', 'inscription au reseau', 'candidature', 'candidater', 'postuler', 'demande d adhesion', 'join', 'membership', 'apply', 'become member', 'conditions', 'eligible', 'eligibilite'],
    build: ({ L }) => ({
      topic: 'adhesion',
      matched: true,
      paragraphs: [
        L(
          "L'adhésion se fait en ligne, en trois étapes et environ cinq minutes :",
          'You apply online in three steps, in about five minutes:',
        ),
      ],
      bullets: [
        L('Identité et contact', 'Identity and contact details'),
        L('Votre organisation (ministère, agence, institution...)', 'Your organisation (ministry, agency, institution...)'),
        L('Catégorie de membre et commissions qui vous intéressent', 'Membership category and committees of interest'),
      ],
      links: [
        { label: L('Demander mon adhésion', 'Apply now'), url: '/adhesion', primary: true },
        { label: L('Suivre ma demande', 'Track my application'), url: '/adhesion/suivi' },
      ],
      suggestions: [L('Quelles catégories de membres ?', 'What membership categories?'), L('Combien coûte la cotisation ?', 'How much is the fee?'), L('Suivre ma demande', 'Track my application')],
    }),
  },
  {
    id: 'apres-adhesion',
    keywords: ['apres ma demande', 'delai', 'combien de temps', 'validation', 'valide', 'examen', 'reponse du bureau', 'how long', 'approved'],
    build: ({ L }) => ({
      topic: 'apres-adhesion',
      matched: true,
      paragraphs: [
        L(
          'Le bureau examine chaque demande. Vous recevez un numéro de suivi (format RL-AAAA-NNNN) dès l’envoi du formulaire.',
          'The board reviews every application. You get a tracking number (format RL-YYYY-NNNN) as soon as you submit.',
        ),
        L(
          'Une fois la demande validée, un e-mail vous donne un lien pour créer votre mot de passe et accéder à l’espace membre.',
          'Once approved, you receive an email with a link to create your password and access the member area.',
        ),
      ],
      links: [{ label: L('Suivre ma demande', 'Track my application'), url: '/adhesion/suivi', primary: true }],
      suggestions: [L('Comment me connecter ?', 'How do I log in?'), L('Contacter le secrétariat', 'Contact the secretariat')],
    }),
  },
  {
    id: 'categories',
    keywords: ['categorie', 'categories', 'type de membre', 'types de membres', 'titulaire', 'associe', 'honneur', 'ancien directeur', 'statut de membre', 'category', 'categories of members'],
    build: ({ L }) => ({
      topic: 'categories',
      matched: true,
      paragraphs: [L('Il existe cinq catégories de membres :', 'There are five membership categories:')],
      bullets: CATEGORY_DETAILS.map((c) => `${CATEGORY_LABELS[c.id]} : ${c.hint}`),
      links: [{ label: L('Choisir ma catégorie', 'Choose my category'), url: '/adhesion', primary: true }],
      suggestions: [L('Combien coûte la cotisation ?', 'How much is the fee?'), L('Comment adhérer ?', 'How do I join?')],
    }),
  },
  {
    id: 'cotisation',
    keywords: ['cotisation', 'cotiser', 'prix', 'tarif', 'tarifs', 'cout', 'coute', 'payer', 'paiement', 'frais', 'montant', 'gratuit', 'fee', 'fees', 'price', 'cost', 'pay', 'mobile money', 'virement'],
    build: ({ L }) => ({
      topic: 'cotisation',
      matched: true,
      paragraphs: [L('La cotisation est annuelle et dépend de la catégorie :', 'The fee is yearly and depends on the category:')],
      bullets: CATEGORY_DETAILS.map(
        (c) => `${CATEGORY_LABELS[c.id]} : ${known(c.fee) ? c.fee : L('montant communiqué par le secrétariat', 'amount provided by the secretariat')}`,
      ),
      links: [{ label: L('Demander mon adhésion', 'Apply now'), url: '/adhesion', primary: true }],
      suggestions: [L('Moyens de paiement ?', 'Payment methods?'), L('Quelles catégories de membres ?', 'What membership categories?')],
    }),
  },
  {
    id: 'paiement',
    keywords: ['moyens de paiement', 'comment payer', 'carte bancaire', 'mobile money', 'virement bancaire', 'payment method', 'payment methods'],
    build: ({ L }) => ({
      topic: 'paiement',
      matched: true,
      paragraphs: [
        L(
          "Une fois membre, vous réglez la cotisation depuis l'espace membre, rubrique Cotisation :",
          'Once a member, you pay the fee from the member area, Contribution section:',
        ),
      ],
      bullets: [L('Mobile money', 'Mobile money'), L('Virement bancaire', 'Bank transfer'), L('Carte bancaire', 'Bank card')],
      links: [{ label: L('Espace membre', 'Member area'), url: '/connexion', primary: true }],
      suggestions: [L('Combien coûte la cotisation ?', 'How much is the fee?')],
    }),
  },
  {
    id: 'suivi',
    keywords: ['suivi', 'suivre', 'ma demande', 'reference', 'numero de suivi', 'statut de ma demande', 'track', 'tracking', 'where is my application'],
    build: ({ L }) => ({
      topic: 'suivi',
      matched: true,
      paragraphs: [
        L(
          'Pour suivre votre demande, munissez-vous de votre numéro (par exemple RL-2026-0131) et de l’e-mail utilisé lors de l’envoi.',
          'To track your application, you need your reference (for example RL-2026-0131) and the email you applied with.',
        ),
        L('Vous pouvez aussi me donner directement votre numéro.', 'You can also type your reference here.'),
      ],
      links: [{ label: L('Suivre ma demande', 'Track my application'), url: '/adhesion/suivi', primary: true }],
      suggestions: [L('Combien de temps pour la validation ?', 'How long does approval take?')],
    }),
  },
  {
    id: 'evenements',
    keywords: [
      'evenement', 'evenements', 'agenda', 'prochain', 'prochains', 'rendez-vous', 'calendrier', 'date', 'quand', 'webinaire', 'atelier', 'forum',
      'lancement', 'assemblee', 'reunion', 'conference', 'event', 'events', 'upcoming', 'webinar', 'workshop', 'inscrire', 'inscription',
    ],
    build: (ctx) => {
      const { L, lang } = ctx;
      const specific = best(ctx, EVENTS, (e) => [e.title, e.type], 1);
      if (specific) {
        const past = new Date(specific.date).getTime() < ctx.now;
        const left = specific.seats - specific.registered;
        return {
          topic: 'evenement',
          matched: true,
          paragraphs: [
            `${specific.title}${past ? L(' (passé)', ' (past)') : ''}.`,
            specific.summary,
            past
              ? ''
              : specific.membersOnly
                ? L('Réservé aux membres du réseau.', 'Members only.')
                : L(`Ouvert à tous, ${Math.max(left, 0)} places restantes.`, `Open to all, ${Math.max(left, 0)} seats left.`),
          ].filter(Boolean),
          bullets: specific.program.slice(0, 5).map((p) => `${p.time} · ${p.label}`),
          cards: [eventCard(specific, ctx)],
          links: [
            { label: past ? L("Voir l'événement", 'See the event') : L("Je m'inscris", 'Register'), url: `/evenements/${specific.slug}`, primary: true },
            ...(specific.slug === 'lancement-officiel-2027' && !past ? [{ label: L("Créer mon visuel J'y serai", 'Create my "I\'ll be there" visual'), url: '/j-y-serai' }] : []),
          ],
          suggestions: [L('Autres événements', 'Other events'), L('Comment adhérer ?', 'How do I join?')],
        };
      }
      const next = upcoming(ctx.now).slice(0, 3);
      if (!next.length) {
        return {
          topic: 'evenements',
          matched: true,
          paragraphs: [L('Aucun événement à venir pour le moment. Le prochain agenda sera publié bientôt.', 'No upcoming events yet. The next calendar will be published soon.')],
          links: [{ label: L('Voir les événements', 'See events'), url: '/evenements', primary: true }],
        };
      }
      return {
        topic: 'evenements',
        matched: true,
        paragraphs: [
          L(
            `Prochain rendez-vous : ${next[0].title}, le ${date(next[0].date, lang)}.`,
            `Next up: ${next[0].title}, on ${date(next[0].date, lang)}.`,
          ),
          next.length > 1 ? L('Les suivants :', 'Coming next:') : '',
        ].filter(Boolean),
        cards: next.map((e) => eventCard(e, ctx)),
        links: [{ label: L("Tout l'agenda", 'Full calendar'), url: '/evenements', primary: true }],
        suggestions: [L('Le lancement officiel', 'The official launch'), L('Le webinaire interopérabilité', 'The interoperability webinar')],
      };
    },
  },
  {
    id: 'jyserai',
    keywords: ['j y serai', 'jy serai', 'visuel', 'badge', 'affiche', 'partager ma participation', 'i ll be there'],
    build: ({ L }) => ({
      topic: 'jyserai',
      matched: true,
      paragraphs: [
        L(
          "Annoncez votre venue au lancement officiel avec un visuel personnalisé « J'y serai » (votre photo, nom et pays), prêt à partager sur les réseaux.",
          'Announce that you are coming to the official launch with a personalised "I\'ll be there" visual (photo, name, country), ready to share.',
        ),
      ],
      links: [{ label: L('Créer mon visuel', 'Create my visual'), url: '/j-y-serai', primary: true }],
      suggestions: [L('Le lancement officiel', 'The official launch')],
    }),
  },
  {
    id: 'galerie',
    keywords: ['galerie', 'photos', 'album', 'albums', 'images', 'gallery', 'pictures'],
    build: ({ L }) => ({
      topic: 'galerie',
      matched: true,
      paragraphs: [
        L(
          'La galerie rassemble les photos des assemblées, sessions du bureau, ateliers et rencontres du réseau, classées par album.',
          'The gallery gathers photos from general assemblies, board sessions, workshops and network meetings, sorted by album.',
        ),
      ],
      links: [{ label: L('Voir la galerie', 'See the gallery'), url: '/galerie', primary: true }],
      suggestions: [L('Les prochains événements', 'Upcoming events')],
    }),
  },
  {
    id: 'poles',
    keywords: [
      'pole', 'poles', 'commission', 'commissions', 'groupe de travail', 'groupes de travail', 'thematique', 'thematiques', 'working group', 'working groups', 'committee', 'committees',
      ...POLES.flatMap((p) => [p.short, ...p.themes]),
      'interoperabilite', 'formation', 'formations', 'mentorat', 'donnees', 'gouvernance', 'partenariat',
    ],
    build: (ctx) => {
      const { L } = ctx;
      const specific = best(ctx, POLES, (p) => [p.name, p.short, ...p.themes], 0.85);
      if (specific) {
        return {
          topic: 'pole',
          matched: true,
          paragraphs: [`${L('Commission', 'Committee')} ${specific.name}.`, specific.mission],
          bullets: specific.themes,
          cards: [poleCard(specific, ctx)],
          links: [
            { label: L('Voir la commission', 'See the committee'), url: `/commissions/${specific.slug}`, primary: true },
            { label: L('Rejoindre la commission', 'Join this committee'), url: '/adhesion' },
          ],
          suggestions: [L('Toutes les commissions', 'All committees'), L('Comment adhérer ?', 'How do I join?')],
        };
      }
      return {
        topic: 'poles',
        matched: true,
        paragraphs: [
          L(
            `Le réseau compte ${POLES.length} commissions thématiques. Chaque membre en rejoint une ou plusieurs pour partager des documents et préparer des notes entre pays.`,
            `The network has ${POLES.length} committees. Each member joins one or more to share documents and prepare notes across countries.`,
          ),
        ],
        cards: POLES.map((p) => poleCard(p, ctx)),
        links: [{ label: L('Voir les commissions', 'See the committees'), url: '/commissions', primary: true }],
        suggestions: [L('Commission échange des données', 'Data exchange committee'), L('Commission renforcement des compétences', 'Capacity building committee')],
      };
    },
  },
  {
    id: 'bureau',
    keywords: ['bureau', 'president', 'presidente', 'vice-president', 'secretaire', 'secretariat general', 'tresorier', 'tresoriere', 'compose', 'composition', 'dirigeants', 'elu', 'elus', 'election', 'mandat', 'board', 'chair', 'leadership', 'gouvernance du reseau'],
    build: ({ L }) => {
      const groups = [...new Set(BOARD.map((s) => s.group))];
      const named = BOARD.filter((s) => s.holder);
      return {
        topic: 'bureau',
        matched: true,
        paragraphs: [
          L(
            `Le premier bureau compte ${BOARD.length} postes répartis en ${groups.length} groupes. Il a été élu à Addis-Abeba pour un mandat d'un an.`,
            `The first board has ${BOARD.length} seats in ${groups.length} groups. It was elected in Addis Ababa for a one-year term.`,
          ),
          named.length
            ? ''
            : L('Les noms des titulaires seront publiés sur la page du réseau.', 'The names of the office holders will be published on the network page.'),
        ].filter(Boolean),
        bullets: groups.map((g) => {
          const n = BOARD.filter((s) => s.group === g).length;
          return L(`${g} : ${n} poste${n > 1 ? 's' : ''}`, `${g}: ${n} seat${n > 1 ? 's' : ''}`);
        }),
        links: [{ label: L('Voir le bureau', 'See the board'), url: '/le-reseau', fragment: 'bureau', primary: true }],
        suggestions: [L('Fonctionnement du réseau', 'How the network works'), L('Quelles sont les commissions ?', 'What are the committees?')],
      };
    },
  },
  {
    id: 'contact',
    keywords: ['contact', 'contacter', 'joindre', 'ecrire', 'email', 'e-mail', 'mail', 'adresse', 'telephone', 'numero', 'siege', 'secretariat', 'appeler', 'whatsapp', 'reach', 'phone', 'address'],
    build: ({ L }) => ({
      topic: 'contact',
      matched: true,
      paragraphs: [
        L(
          `Écrivez au secrétariat à ${SITE.email} ou via le formulaire de contact. Réponse sous cinq jours ouvrés.`,
          `Write to the secretariat at ${SITE.email} or use the contact form. We reply within five working days.`,
        ),
      ],
      bullets: [
        ...(known(SITE.phone) ? [L(`Téléphone : ${SITE.phone}`, `Phone: ${SITE.phone}`)] : []),
        ...(known(SITE.headquarters) ? [L(`Siège : ${SITE.headquarters}`, `Headquarters: ${SITE.headquarters}`)] : []),
      ],
      links: [
        { label: L('Formulaire de contact', 'Contact form'), url: '/contact', primary: true },
        { label: SITE.email, url: `mailto:${SITE.email}`, external: true },
      ],
      suggestions: [L('Devenir partenaire', 'Become a partner'), L('Comment adhérer ?', 'How do I join?')],
    }),
  },
  {
    id: 'partenaires',
    keywords: ['partenaire', 'partenaires', 'sponsor', 'sponsoriser', 'financer', 'financement', 'bailleur', 'bailleurs', 'soutenir', 'donateur', 'partner', 'partners', 'funding', 'africa cdc', 'oms'],
    build: ({ L }) => ({
      topic: 'partenaires',
      matched: true,
      paragraphs: [
        L(
          'Le réseau travaille avec des partenaires techniques et financiers, des institutions et des entreprises.',
          'The network works with technical and financial partners, institutions and companies.',
        ),
        PARTNERS.length
          ? L(`Partenaires actuels : ${PARTNERS.map((p) => p.name).join(', ')}.`, `Current partners: ${PARTNERS.map((p) => p.name).join(', ')}.`)
          : '',
        L('Pour soutenir le réseau, remplissez le formulaire de la page Partenaires.', 'To support the network, fill in the form on the Partners page.'),
      ].filter(Boolean),
      links: [{ label: L('Devenir partenaire', 'Become a partner'), url: '/partenaires', primary: true }],
      suggestions: [L('Commission partenariats', 'Partnerships committee'), L('Contacter le secrétariat', 'Contact the secretariat')],
    }),
  },
  {
    id: 'ressources',
    keywords: ['document', 'documents', 'ressource', 'ressources', 'statuts', 'note conceptuelle', 'telecharger', 'pdf', 'guide', 'rapport', 'compte rendu', 'publication', 'publications', 'reglement', 'etude', 'download', 'resources', 'bylaws'],
    build: (ctx) => {
      const { L, lang } = ctx;
      const specific = best(ctx, RESOURCES, (r) => [r.title], 1);
      const card = (r: (typeof RESOURCES)[number]): AssistantCard => ({
        title: r.title,
        meta: `${r.type} · ${r.size} · ${date(r.date, lang)}`,
        url: '/ressources',
        icon: r.access === 'public' ? 'download' : 'lock',
        tag: r.access === 'membres' ? L('Membres', 'Members') : undefined,
      });
      if (specific) {
        return {
          topic: 'ressource',
          matched: true,
          paragraphs: [
            specific.access === 'public'
              ? L(`« ${specific.title} » est en accès libre.`, `"${specific.title}" is freely available.`)
              : L(`« ${specific.title} » est réservé aux membres connectés.`, `"${specific.title}" is for logged-in members only.`),
          ],
          cards: [card(specific)],
          links: [
            { label: L('Aller aux ressources', 'Go to resources'), url: '/ressources', primary: true },
            ...(specific.access === 'membres' ? [{ label: L('Me connecter', 'Log in'), url: '/connexion' }] : []),
          ],
          suggestions: [L('Autres documents', 'Other documents')],
        };
      }
      const open = RESOURCES.filter((r) => r.access === 'public');
      const reserved = RESOURCES.length - open.length;
      return {
        topic: 'ressources',
        matched: true,
        paragraphs: [
          L(
            `${open.length} documents sont en accès libre. ${reserved} autres sont réservés aux membres connectés.`,
            `${open.length} documents are freely available. ${reserved} more are for logged-in members.`,
          ),
        ],
        cards: open.slice(0, 4).map(card),
        links: [{ label: L('Toutes les ressources', 'All resources'), url: '/ressources', primary: true }],
        suggestions: [L('Les statuts', 'The bylaws'), L('La note conceptuelle', 'The concept note')],
      };
    },
  },
  {
    id: 'actualites',
    keywords: ['actualite', 'actualites', 'nouvelles', 'nouveaute', 'news', 'derniere', 'dernieres', 'quoi de neuf', 'latest', 'blog', 'article'],
    build: (ctx) => {
      const { L, lang } = ctx;
      const latest = [...NEWS].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
      return {
        topic: 'actualites',
        matched: true,
        paragraphs: [L('Les dernières nouvelles du réseau :', 'Latest news from the network:')],
        cards: latest.map((n) => ({ title: n.title, meta: `${n.category} · ${date(n.date, lang)}`, url: `/actualites/${n.slug}`, icon: 'file' })),
        links: [{ label: L('Toutes les actualités', 'All news'), url: '/actualites', primary: true }],
        suggestions: [L('Prochains événements', 'Upcoming events')],
      };
    },
  },
  {
    id: 'connexion',
    keywords: ['connexion', 'connecter', 'se connecter', 'login', 'log in', 'mot de passe', 'password', 'compte', 'espace membre', 'identifiant', 'oublie', 'annuaire', 'directory', 'google'],
    build: ({ L }) => ({
      topic: 'connexion',
      matched: true,
      paragraphs: [
        L(
          "L'espace membre donne accès à l'annuaire, aux documents réservés, aux commissions et aux inscriptions. Connectez-vous avec votre e-mail ou votre compte Google.",
          'The member area gives access to the directory, reserved documents, committees and registrations. Log in with your email or Google account.',
        ),
        L(
          "Première connexion : utilisez le lien reçu par e-mail après la validation de votre demande pour créer votre mot de passe.",
          'First time: use the link emailed to you after approval to create your password.',
        ),
      ],
      links: [
        { label: L('Me connecter', 'Log in'), url: '/connexion', primary: true },
        { label: L('Mot de passe oublié', 'Forgot password'), url: '/mot-de-passe-oublie' },
      ],
      suggestions: [L('Comment adhérer ?', 'How do I join?')],
    }),
  },
];

// ---------------------------------------------------------------------------

const REFERENCE = /\bRL-\d{4}-\d{3,5}\b/i;

export function defaultSuggestions(lang: Lang, url: string): string[] {
  const list = starters(lang, url);
  return lang === 'fr' ? list.map((t) => t.replace(/ ([?!:;])/g, '\u00a0$1')) : list;
}

function starters(lang: Lang, url: string): string[] {
  const L = (fr: string, en: string) => (lang === 'en' ? en : fr);
  if (url.startsWith('/evenements') || url.startsWith('/j-y-serai')) {
    return [L('Prochains événements', 'Upcoming events'), L('Le lancement officiel', 'The official launch'), L("Créer mon visuel J'y serai", 'Create my "I\'ll be there" visual'), L('Comment adhérer ?', 'How do I join?')];
  }
  if (url.startsWith('/adhesion')) {
    return [L('Quelles catégories de membres ?', 'What membership categories?'), L('Combien coûte la cotisation ?', 'How much is the fee?'), L('Combien de temps pour la validation ?', 'How long does approval take?'), L('Suivre ma demande', 'Track my application')];
  }
  if (url.startsWith('/commissions')) {
    return [L('Quelles sont les commissions ?', 'What are the committees?'), L('Commission échange des données', 'Data exchange committee'), L('Comment rejoindre une commission ?', 'How do I join a committee?'), L('Comment adhérer ?', 'How do I join?')];
  }
  if (url.startsWith('/ressources')) {
    return [L('Les statuts', 'The bylaws'), L('La note conceptuelle', 'The concept note'), L('Documents réservés aux membres', 'Members-only documents'), L('Comment me connecter ?', 'How do I log in?')];
  }
  if (url.startsWith('/partenaires')) {
    return [L('Devenir partenaire', 'Become a partner'), L('Commission partenariats', 'Partnerships committee'), L('Contacter le secrétariat', 'Contact the secretariat')];
  }
  return [L('Comment adhérer ?', 'How do I join?'), L('Prochains événements', 'Upcoming events'), L('Qui compose le bureau ?', 'Who sits on the board?'), L('Contacter le secrétariat', 'Contact the secretariat')];
}

/** Espace insécable avant ? ! : ; en français, pour qu'ils ne partent pas seuls à la ligne. */
function typeset(reply: AssistantReply, lang: Lang): AssistantReply {
  if (lang !== 'fr') return reply;
  const fix = (t: string) => t.replace(/ ([?!:;])/g, '\u00a0$1');
  return {
    ...reply,
    paragraphs: reply.paragraphs.map(fix),
    bullets: reply.bullets?.map(fix),
    suggestions: reply.suggestions?.map(fix),
    cards: reply.cards?.map((c) => ({ ...c, title: fix(c.title) })),
    links: reply.links?.map((l) => ({ ...l, label: fix(l.label) })),
  };
}

export function answer(question: string, lang: Lang, now = Date.now()): AssistantReply {
  return typeset(compose(question, lang, now), lang);
}

function compose(question: string, lang: Lang, now: number): AssistantReply {
  const L = (fr: string, en: string) => (lang === 'en' ? en : fr);
  const ctx: Ctx = { q: normalize(question), tokens: tokenize(question), lang, now, L };

  // Numéro de suivi saisi directement : on ouvre le suivi déjà rempli.
  const ref = question.match(REFERENCE)?.[0]?.toUpperCase();
  if (ref) {
    return {
      topic: 'suivi',
      matched: true,
      paragraphs: [
        L(`Voici le suivi de la demande ${ref}. Il vous suffira de confirmer l'e-mail utilisé lors de l'envoi.`, `Here is the tracking page for ${ref}. Just confirm the email you applied with.`),
      ],
      links: [{ label: L(`Suivre ${ref}`, `Track ${ref}`), url: '/adhesion/suivi', queryParams: { ref }, primary: true }],
      suggestions: [L('Combien de temps pour la validation ?', 'How long does approval take?')],
    };
  }

  const scored = INTENTS.map((intent) => ({
    intent,
    score: [...new Set(intent.keywords.map(normalize))].reduce((sum, k) => sum + keywordScore(ctx, k), 0),
  })).sort((a, b) => b.score - a.score);

  // Salutation seule (« bonjour ») ou salutation + vraie question : on garde la question.
  const top = scored.find((s) => s.score >= 1.5 && !(s.intent.id === 'salutation' && scored.some((o) => o !== s && o.score >= 1.5)));
  if (top) return top.intent.build(ctx);

  // Aucun sujet : une commission, un événement ou un document cité par son nom ?
  for (const id of ['poles', 'evenements', 'ressources']) {
    const reply = INTENTS.find((i) => i.id === id)!.build(ctx);
    if (reply.topic !== id) return reply;
  }

  return {
    topic: 'inconnu',
    matched: false,
    paragraphs: [
      L(
        "Je n'ai pas trouvé de réponse précise dans les contenus du site. Reformulez votre question, ou écrivez au secrétariat : il répond sous cinq jours ouvrés.",
        "I couldn't find a precise answer in the website content. Try rephrasing, or write to the secretariat: they reply within five working days.",
      ),
    ],
    links: [
      { label: L('Écrire au secrétariat', 'Write to the secretariat'), url: '/contact', primary: true },
      { label: SITE.email, url: `mailto:${SITE.email}`, external: true },
    ],
    suggestions: defaultSuggestions(lang, '/'),
  };
}
