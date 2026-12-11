# RALSN, site web (front-end)

Front-end Angular du Réseau Africain des Leaders de Santé Numérique.
Trois espaces : site public, espace membre, back-office du bureau.

Le backend n'est pas inclus. Les écrans fonctionnent avec des données d'exemple
(dossier `src/app/core/data`). Les services sont prêts à être branchés sur une API.

## Démarrer

Prérequis : Node.js 22 ou plus récent.

```bash
npm install
npm start          # http://localhost:4200
npm run build      # version de production dans dist/ralsn-web/browser
```

Comptes de démonstration (page Connexion, mot de passe libre de 4 caractères ou plus) :

| Compte | E-mail | Accès |
| --- | --- | --- |
| Membre | membre@ralsn.org | Espace membre |
| Bureau | admin@ralsn.org | Back-office |
| Auditeur | auditeur@ralsn.org | Tableau de bord et Audit, en lecture seule |

Suivi de demande de démonstration : `RL-2026-0131` avec `s.okafor@exemple.org`.

## Structure

```
src/
  styles/                 Styles globaux et charte graphique
    _tokens.scss          Couleurs, polices, arrondis, points de rupture
    _base.scss            Mise en forme de base
    _layout.scss          Conteneurs, sections, grilles
    _components.scss      Boutons, cartes, champs, badges, tableaux...
    _backoffice.scss      Éléments communs espace membre et back-office
    _shell.scss           Gabarit à barre latérale
    _motion.scss          Animations partagées (apparitions, compteurs, entrées de page)
  app/
    app.routes.ts         Routes principales (chargement à la demande)
    app.config.ts         Configuration (routeur, langue française)
    core/
      config/             Nom du réseau, coordonnées, sous-régions, liens du menu
      i18n/               Textes FR et EN, service de langue, pipe t
      interceptors/       Journal des appels API (prend le relais quand le backend est branché)
      models/             Types de données et libellés affichés
      data/               Données d'exemple (à supprimer avec le backend)
      services/           Accès aux données (un service par domaine)
      guards/             Protection des espaces membre et admin
    shared/
      components/         Icône, logo, badge de statut, compte à rebours, QR
      directives/         Animations : apparition au scroll (appReveal), compteurs (appCountUp)
      pipes/              Petits utilitaires d'affichage
    layouts/              Gabarits : public, connexion, membre, admin
    features/
      public/             Pages du site public
      auth/               Connexion, mot de passe oublié, première connexion
      member/             Espace membre
      admin/              Back-office
```

Chaque page est un composant autonome (standalone) dans `features/<espace>/pages/<page>/`,
avec son fichier `.ts`, son `.html` et, si besoin, son `.scss`.

## Pages

| Espace | Adresse | Page |
| --- | --- | --- |
| Public | `/` | Accueil |
| Public | `/le-reseau` | Présentation, histoire, bureau, fonctionnement |
| Public | `/commissions`, `/commissions/:slug` | Commissions thématiques (les anciennes adresses `/poles` redirigent ici) |
| Public | `/galerie`, `/galerie/:slug` | Galerie : albums photo et visionneuse |
| Public | `/evenements`, `/evenements/:slug` | Agenda, inscription, ajout à l'agenda |
| Public | `/actualites`, `/actualites/:slug` | Actualités et partage |
| Public | `/ressources` | Documents avec recherche et filtres |
| Public | `/partenaires` | Formules et formulaire partenaire |
| Public | `/adhesion` | Demande d'adhésion en 3 étapes |
| Public | `/adhesion/suivi` | Suivi de la demande |
| Public | `/j-y-serai` | Générateur de visuel |
| Public | `/contact`, `/mentions-legales` | Contact et mentions |
| Connexion | `/connexion`, `/mot-de-passe-oublie`, `/premiere-connexion` | Accès membres |
| Membre | `/espace-membre` | Tableau de bord, profil, mes commissions et leur espace d'échange, annuaire, documents réservés, événements, cotisation, notifications |
| Admin | `/admin` | Tableau de bord, demandes, membres, cotisations, événements, contenus, partenaires, rôles |

## Brancher le backend

1. Renseigner l'adresse de l'API dans `src/environments/environment.ts`.
2. Dans chaque service de `core/services`, remplacer `mockResponse(...)` par un appel `HttpClient`.
   Les méthodes renvoient déjà des `Observable`, les écrans n'ont pas à changer.
3. Remplacer la connexion de démonstration de `AuthService` par l'authentification réelle (jeton).
4. Supprimer le dossier `core/data`.

Les modèles de `core/models/index.ts` décrivent les données attendues.

## Photos (galerie et commissions)

- Commissions : `public/images/commissions/<slug>.jpg` (16/9), ex. `gouvernance.jpg`.
- Galerie : `public/images/galerie/<album>/01.jpg`, `02.jpg`... Les albums sont décrits dans
  `src/app/core/data/gallery.data.ts` (titre, date, lieu, résumé, nombre de photos).
- Tant qu'un fichier manque, un visuel aux couleurs du réseau s'affiche à sa place.
- Dans le code, les commissions gardent le nom technique `Pole` / `poles` (modèle, service, API `GET /api/poles`).

## Personnaliser

- Nom, e-mail, téléphone, siège : `src/app/core/config/site.config.ts`.
- Couleurs et polices : `src/styles/_tokens.scss`.
- Logo : composant `src/app/shared/components/logo.ts` (logo texte provisoire).

## À remplacer avant la mise en ligne

Les noms, chiffres, dates et événements sont des exemples. Les valeurs entre crochets
sont à compléter : `[MONTANT]`, `[TÉLÉPHONE]`, `[SIÈGE]`, `[VILLE]`, `[LIEU]`, `[IBAN]`,
`[HÉBERGEUR]`. L'adresse `contact@ralsn.org` est fictive.

## Choix techniques

- Angular 22, composants autonomes, signaux, sans zone.js.
- Chaque espace est chargé à la demande pour des pages légères sur réseau mobile.
- Aucune bibliothèque d'interface : styles maison, icônes SVG intégrées.
- Polices Space Grotesk et Inter (Google Fonts).

## Langues (FR / EN)

Le sélecteur FR / EN est dans l'en-tête, le menu mobile et le pied de page. Le choix est gardé dans le navigateur.

- Les textes sont dans `src/app/core/i18n/fr.ts` et `en.ts`. Une clé ajoutée en français
  doit exister en anglais, sinon le projet ne compile pas.
- Dans un gabarit : `{{ 'home.title' | t }}`, avec paramètre : `{{ 'home.goal' | t: { year: 2027 } }}`.
- Traduits aujourd'hui : en-tête, menu, pied de page, accueil, en-têtes des pages principales.
  Le reste des pages et les contenus (actualités, pôles, événements) restent en français :
  à traduire de la même façon, ou à recevoir en deux langues depuis l'API.

## Espace membre

- Barre latérale avec la carte du membre, barre du haut avec recherche rapide (Ctrl+K ou ⌘K) et notifications.
- `/espace-membre/commissions/:slug` : espace d'échange d'une commission (discussion, documents, réunions, membres).
  Données : `core/data/commission-space.data.ts`, service `CommissionSpaceService` (à brancher sur `/api/commissions/...`).
- Annuaire, documents réservés et espaces de commission portent un filigrane au nom du membre (`features/member/components/watermark.ts`).
- Profil : photo (recadrée en 400 × 400), mot de passe, appareils de confiance (`AccountService`).
- Styles communs : `src/styles/_member.scss`.

## Back-office : Apparence

`/admin/apparence` règle les couleurs (trois thèmes ou deux couleurs libres), le bandeau d'annonce,
le menu, le pied de page et les animations, en français et en anglais, avec un aperçu bureau et mobile.
Les réglages sont dans `AppearanceService` (aujourd'hui en stockage local, demain `GET` et `PUT /api/appearance`).
Les couleurs sont appliquées en variables CSS : tout le site suit sans recompiler.

## Back-office : Audit

`/admin/audit` montre trois vues en lecture seule :

- Journal d'activité : connexions, décisions sur les adhésions, membres, paiements, rôles, apparence.
  Les services appellent `AuditService.record()`. Avec le backend, c'est le serveur qui écrit
  le journal (`GET /api/audit`), sans possibilité de modifier ou supprimer une ligne.
- Appels API : chaque `mockResponse()` déclare la route attendue (ex. `GET /api/members`) et
  s'inscrit dans le journal. Une fois HttpClient branché, `apiLogInterceptor` fait le même travail.
- Santé de l'API : nombre d'appels, temps moyen et erreurs par point d'accès.

Le rôle Auditeur ne voit que le tableau de bord et l'audit.
