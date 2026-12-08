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
      config/             Nom du réseau, coordonnées, sous-régions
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
| Public | `/poles`, `/poles/:slug` | Pôles de travail |
| Public | `/evenements`, `/evenements/:slug` | Agenda, inscription, ajout à l'agenda |
| Public | `/actualites`, `/actualites/:slug` | Actualités et partage |
| Public | `/ressources` | Documents avec recherche et filtres |
| Public | `/partenaires` | Formules et formulaire partenaire |
| Public | `/adhesion` | Demande d'adhésion en 3 étapes |
| Public | `/adhesion/suivi` | Suivi de la demande |
| Public | `/j-y-serai` | Générateur de visuel |
| Public | `/contact`, `/mentions-legales` | Contact et mentions |
| Connexion | `/connexion`, `/mot-de-passe-oublie`, `/premiere-connexion` | Accès membres |
| Membre | `/espace-membre` | Tableau de bord, annuaire, pôles, documents, événements, cotisation, notifications, profil |
| Admin | `/admin` | Tableau de bord, demandes, membres, cotisations, événements, contenus, partenaires, rôles |

## Brancher le backend

1. Renseigner l'adresse de l'API dans `src/environments/environment.ts`.
2. Dans chaque service de `core/services`, remplacer `mockResponse(...)` par un appel `HttpClient`.
   Les méthodes renvoient déjà des `Observable`, les écrans n'ont pas à changer.
3. Remplacer la connexion de démonstration de `AuthService` par l'authentification réelle (jeton).
4. Supprimer le dossier `core/data`.

Les modèles de `core/models/index.ts` décrivent les données attendues.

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
