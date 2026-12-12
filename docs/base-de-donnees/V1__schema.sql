-- =============================================================================
-- RALSN, Réseau Africain des Leaders de Santé Numérique
-- V1 : schéma initial de la base de données (PostgreSQL 16, migration Flyway)
--
-- Conventions
--   * tables et colonnes en français, au singulier, en snake_case, sans accents
--   * clé primaire UUID générée par la base ; codes lisibles à part (numéro, référence, slug)
--   * valeurs fermées en VARCHAR + CHECK  ->  @Enumerated(EnumType.STRING) côté JPA
--   * cree_le / modifie_le / version sur les tables modifiables (version = @Version)
--   * textes éditoriaux en deux langues : colonnes _fr (obligatoire) et _en (facultative)
-- =============================================================================


-- -----------------------------------------------------------------------------
-- 1. Référentiels
-- -----------------------------------------------------------------------------

CREATE TABLE sous_region (
    code     VARCHAR(20)  PRIMARY KEY,                   -- NORD, OUEST, CENTRE, EST, AUSTRALE
    nom_fr   VARCHAR(60)  NOT NULL,
    nom_en   VARCHAR(60)  NOT NULL,
    ordre    SMALLINT     NOT NULL DEFAULT 0
);

CREATE TABLE pays (
    code_iso2         CHAR(2)      PRIMARY KEY,          -- ISO 3166-1 alpha-2
    nom_fr            VARCHAR(80)  NOT NULL,
    nom_en            VARCHAR(80)  NOT NULL,
    sous_region_code  VARCHAR(20)  NOT NULL REFERENCES sous_region (code),
    membre_ua         BOOLEAN      NOT NULL DEFAULT TRUE -- État membre de l'Union africaine
);

CREATE TABLE categorie_membre (
    code                  VARCHAR(20)    PRIMARY KEY,    -- TITULAIRE, ANCIEN, ASSOCIE, PARTENAIRE, HONNEUR
    libelle_fr            VARCHAR(80)    NOT NULL,
    libelle_en            VARCHAR(80)    NOT NULL,
    description_fr        VARCHAR(255),
    cotisation_annuelle   NUMERIC(10,2),                 -- NULL = selon formule ; 0 = gratuit
    devise                CHAR(3)        NOT NULL DEFAULT 'USD',
    ouverte_aux_demandes  BOOLEAN        NOT NULL DEFAULT TRUE, -- HONNEUR : sur proposition du bureau
    ordre                 SMALLINT       NOT NULL DEFAULT 0
);


-- -----------------------------------------------------------------------------
-- 2. Fichiers (le contenu est dans le stockage objet, la base garde la fiche)
-- -----------------------------------------------------------------------------

CREATE TABLE fichier (
    id                UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    cle_stockage      VARCHAR(300)  NOT NULL UNIQUE,     -- chemin dans le bucket S3 / MinIO
    nom_origine       VARCHAR(255)  NOT NULL,
    type_mime         VARCHAR(100)  NOT NULL,
    taille_octets     BIGINT        NOT NULL CHECK (taille_octets >= 0),
    empreinte_sha256  CHAR(64),
    visibilite        VARCHAR(10)   NOT NULL DEFAULT 'PRIVE' CHECK (visibilite IN ('PUBLIC', 'PRIVE')),
    depose_par        UUID,                               -- FK ajoutée après compte_utilisateur
    cree_le           TIMESTAMPTZ   NOT NULL DEFAULT now()
);


-- -----------------------------------------------------------------------------
-- 3. Membres
-- -----------------------------------------------------------------------------

CREATE SEQUENCE membre_numero_seq START 1;

CREATE TABLE membre (
    id                  UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    numero              VARCHAR(10)   NOT NULL UNIQUE,   -- '0001', attribué à la validation
    prenom              VARCHAR(80)   NOT NULL,
    nom                 VARCHAR(80)   NOT NULL,
    email               VARCHAR(254)  NOT NULL,
    telephone           VARCHAR(30),
    fonction            VARCHAR(150)  NOT NULL,
    organisation        VARCHAR(150)  NOT NULL,
    type_organisation   VARCHAR(40),
    pays_code           CHAR(2)       NOT NULL REFERENCES pays (code_iso2),
    ville               VARCHAR(80),
    categorie_code      VARCHAR(20)   NOT NULL REFERENCES categorie_membre (code),
    linkedin_url        VARCHAR(255),
    presentation        VARCHAR(400),
    photo_id            UUID          REFERENCES fichier (id) ON DELETE SET NULL,
    couleur_avatar      CHAR(7)       NOT NULL DEFAULT '#0FA968', -- couleur des initiales sans photo
    visible_annuaire    BOOLEAN       NOT NULL DEFAULT TRUE,
    afficher_telephone  BOOLEAN       NOT NULL DEFAULT TRUE,
    resume_hebdo        BOOLEAN       NOT NULL DEFAULT TRUE,     -- résumé hebdomadaire par e-mail
    statut              VARCHAR(12)   NOT NULL DEFAULT 'ACTIF' CHECK (statut IN ('ACTIF', 'SUSPENDU', 'RADIE')),
    date_adhesion       DATE          NOT NULL DEFAULT CURRENT_DATE,
    cree_le             TIMESTAMPTZ   NOT NULL DEFAULT now(),
    modifie_le          TIMESTAMPTZ   NOT NULL DEFAULT now(),
    version             INTEGER       NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX ux_membre_email ON membre (lower(email));
CREATE INDEX ix_membre_pays ON membre (pays_code);
CREATE INDEX ix_membre_annuaire ON membre (nom, prenom) WHERE statut = 'ACTIF' AND visible_annuaire;


-- -----------------------------------------------------------------------------
-- 4. Comptes, rôles et sécurité
-- -----------------------------------------------------------------------------

CREATE TABLE compte_utilisateur (
    id                       UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    email                    VARCHAR(254)  NOT NULL,
    mot_de_passe_hash        VARCHAR(100),               -- BCrypt / Argon2 ; NULL tant que non défini
    prenom                   VARCHAR(80)   NOT NULL,
    nom                      VARCHAR(80)   NOT NULL,
    membre_id                UUID          UNIQUE REFERENCES membre (id),  -- NULL pour un compte du bureau sans fiche
    google_id                VARCHAR(64)   UNIQUE,       -- identifiant Google (connexion Google)
    statut                   VARCHAR(12)   NOT NULL DEFAULT 'INVITE' CHECK (statut IN ('INVITE', 'ACTIF', 'DESACTIVE')),
    tentatives_echouees      SMALLINT      NOT NULL DEFAULT 0,
    bloque_jusqu_au          TIMESTAMPTZ,
    derniere_connexion       TIMESTAMPTZ,
    mot_de_passe_modifie_le  TIMESTAMPTZ,
    cree_le                  TIMESTAMPTZ   NOT NULL DEFAULT now(),
    modifie_le               TIMESTAMPTZ   NOT NULL DEFAULT now(),
    version                  INTEGER       NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX ux_compte_email ON compte_utilisateur (lower(email));

ALTER TABLE fichier
    ADD CONSTRAINT fk_fichier_depose_par FOREIGN KEY (depose_par) REFERENCES compte_utilisateur (id) ON DELETE SET NULL;

-- Un compte peut cumuler plusieurs rôles (ex. MEMBRE + RESPONSABLE_COMMISSION).
CREATE TABLE role_utilisateur (
    compte_id     UUID         NOT NULL REFERENCES compte_utilisateur (id) ON DELETE CASCADE,
    role          VARCHAR(30)  NOT NULL CHECK (role IN ('MEMBRE', 'SUPER_ADMIN', 'BUREAU', 'RESPONSABLE_COMMISSION', 'EDITEUR', 'AUDITEUR')),
    attribue_par  UUID         REFERENCES compte_utilisateur (id),
    attribue_le   TIMESTAMPTZ  NOT NULL DEFAULT now(),
    PRIMARY KEY (compte_id, role)
);

-- Liens et codes à usage unique envoyés par e-mail.
CREATE TABLE jeton_authentification (
    id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    compte_id   UUID         NOT NULL REFERENCES compte_utilisateur (id) ON DELETE CASCADE,
    usage       VARCHAR(20)  NOT NULL CHECK (usage IN ('REINITIALISATION_MDP', 'PREMIERE_CONNEXION', 'CODE_CONNEXION')),
    jeton_hash  CHAR(64)     NOT NULL UNIQUE,            -- SHA-256 du jeton, jamais le jeton en clair
    expire_le   TIMESTAMPTZ  NOT NULL,
    utilise_le  TIMESTAMPTZ,
    cree_le     TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX ix_jeton_authentification_compte ON jeton_authentification (compte_id, usage);

-- Appareils de confiance : le code de connexion n'est plus demandé pendant 30 jours.
CREATE TABLE appareil_confiance (
    id               UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    compte_id        UUID          NOT NULL REFERENCES compte_utilisateur (id) ON DELETE CASCADE,
    libelle          VARCHAR(80)   NOT NULL,             -- « Mac · Chrome »
    type             VARCHAR(10)   NOT NULL CHECK (type IN ('ORDINATEUR', 'MOBILE')),
    jeton_hash       CHAR(64)      NOT NULL UNIQUE,
    user_agent       VARCHAR(400),
    derniere_ip      INET,
    vu_le            TIMESTAMPTZ   NOT NULL DEFAULT now(),
    valide_jusqu_au  TIMESTAMPTZ   NOT NULL,
    cree_le          TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX ix_appareil_confiance_compte ON appareil_confiance (compte_id);

-- Session longue : JWT court côté front + jeton de rafraîchissement ici. Révoqués au changement de mot de passe.
CREATE TABLE jeton_rafraichissement (
    id           UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    compte_id    UUID          NOT NULL REFERENCES compte_utilisateur (id) ON DELETE CASCADE,
    appareil_id  UUID          REFERENCES appareil_confiance (id) ON DELETE SET NULL,
    jeton_hash   CHAR(64)      NOT NULL UNIQUE,
    expire_le    TIMESTAMPTZ   NOT NULL,
    revoque_le   TIMESTAMPTZ,
    cree_le      TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX ix_jeton_rafraichissement_compte ON jeton_rafraichissement (compte_id) WHERE revoque_le IS NULL;


-- -----------------------------------------------------------------------------
-- 5. Commissions et espaces d'échange
-- -----------------------------------------------------------------------------

CREATE TABLE commission (
    id                     UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    slug                   VARCHAR(60)   NOT NULL UNIQUE,   -- 'gouvernance', 'donnees'...
    numero                 SMALLINT      NOT NULL UNIQUE,   -- 1 à 6 : affiché « Commission 01 »
    nom_fr                 VARCHAR(150)  NOT NULL,
    nom_en                 VARCHAR(150),
    nom_court_fr           VARCHAR(40)   NOT NULL,
    nom_court_en           VARCHAR(40),
    mission_fr             VARCHAR(400)  NOT NULL,
    mission_en             VARCHAR(400),
    icone                  VARCHAR(30)   NOT NULL,
    image_id               UUID          REFERENCES fichier (id) ON DELETE SET NULL,
    intitule_responsable   VARCHAR(150),                    -- affiché tant que le responsable n'est pas désigné
    active                 BOOLEAN       NOT NULL DEFAULT TRUE,
    cree_le                TIMESTAMPTZ   NOT NULL DEFAULT now(),
    modifie_le             TIMESTAMPTZ   NOT NULL DEFAULT now(),
    version                INTEGER       NOT NULL DEFAULT 0
);

-- « Ce que traite la commission »
CREATE TABLE theme_commission (
    id             UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    commission_id  UUID          NOT NULL REFERENCES commission (id) ON DELETE CASCADE,
    libelle_fr     VARCHAR(120)  NOT NULL,
    libelle_en     VARCHAR(120),
    ordre          SMALLINT      NOT NULL DEFAULT 0
);
CREATE INDEX ix_theme_commission ON theme_commission (commission_id, ordre);

-- Appartenance d'un membre à une commission. role = RESPONSABLE pour le responsable (un seul).
CREATE TABLE membre_commission (
    commission_id  UUID         NOT NULL REFERENCES commission (id) ON DELETE CASCADE,
    membre_id      UUID         NOT NULL REFERENCES membre (id) ON DELETE CASCADE,
    role           VARCHAR(12)  NOT NULL DEFAULT 'MEMBRE' CHECK (role IN ('MEMBRE', 'RESPONSABLE')),
    rejoint_le     TIMESTAMPTZ  NOT NULL DEFAULT now(),
    PRIMARY KEY (commission_id, membre_id)
);
CREATE INDEX ix_membre_commission_membre ON membre_commission (membre_id);
CREATE UNIQUE INDEX ux_commission_un_responsable ON membre_commission (commission_id) WHERE role = 'RESPONSABLE';

-- Discussion de l'espace. parent_id renseigné = réponse à un message.
CREATE TABLE message_commission (
    id             UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    commission_id  UUID          NOT NULL REFERENCES commission (id) ON DELETE CASCADE,
    auteur_id      UUID          NOT NULL REFERENCES membre (id),
    parent_id      UUID          REFERENCES message_commission (id) ON DELETE CASCADE,
    contenu        TEXT          NOT NULL CHECK (length(contenu) BETWEEN 1 AND 5000),
    epingle        BOOLEAN       NOT NULL DEFAULT FALSE,   -- épinglé par le responsable
    cree_le        TIMESTAMPTZ   NOT NULL DEFAULT now(),
    modifie_le     TIMESTAMPTZ,
    supprime_le    TIMESTAMPTZ,                            -- suppression logique
    CHECK (parent_id IS NULL OR epingle = FALSE)           -- on n'épingle pas une réponse
);
CREATE INDEX ix_message_commission_fil ON message_commission (commission_id, cree_le DESC) WHERE parent_id IS NULL;
CREATE INDEX ix_message_commission_reponses ON message_commission (parent_id, cree_le) WHERE parent_id IS NOT NULL;

-- Bouton « J'approuve »
CREATE TABLE approbation_message (
    message_id  UUID         NOT NULL REFERENCES message_commission (id) ON DELETE CASCADE,
    membre_id   UUID         NOT NULL REFERENCES membre (id) ON DELETE CASCADE,
    cree_le     TIMESTAMPTZ  NOT NULL DEFAULT now(),
    PRIMARY KEY (message_id, membre_id)
);

-- Dernière lecture d'un membre dans un espace : non lus = messages des autres créés après lu_jusqu_au.
CREATE TABLE lecture_commission (
    commission_id  UUID         NOT NULL REFERENCES commission (id) ON DELETE CASCADE,
    membre_id      UUID         NOT NULL REFERENCES membre (id) ON DELETE CASCADE,
    lu_jusqu_au    TIMESTAMPTZ  NOT NULL DEFAULT now(),
    PRIMARY KEY (commission_id, membre_id)
);

CREATE TABLE reunion_commission (
    id               UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    commission_id    UUID          NOT NULL REFERENCES commission (id) ON DELETE CASCADE,
    titre            VARCHAR(150)  NOT NULL,
    debut            TIMESTAMPTZ   NOT NULL,
    fin              TIMESTAMPTZ,
    lieu             VARCHAR(150)  NOT NULL,                -- « En ligne » ou lieu
    en_ligne         BOOLEAN       NOT NULL DEFAULT TRUE,
    lien_visio       VARCHAR(500),                          -- montré aux seuls membres
    compte_rendu_id  UUID,                                  -- FK ajoutée après document
    cree_par         UUID          REFERENCES compte_utilisateur (id),
    cree_le          TIMESTAMPTZ   NOT NULL DEFAULT now(),
    modifie_le       TIMESTAMPTZ   NOT NULL DEFAULT now(),
    version          INTEGER       NOT NULL DEFAULT 0,
    CHECK (fin IS NULL OR fin > debut)
);
CREATE INDEX ix_reunion_commission ON reunion_commission (commission_id, debut);


-- -----------------------------------------------------------------------------
-- 6. Adhésions
-- -----------------------------------------------------------------------------

CREATE SEQUENCE demande_adhesion_seq START 1;

CREATE TABLE demande_adhesion (
    id                     UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    reference              VARCHAR(20)   NOT NULL UNIQUE,   -- 'RL-2026-0131', sert au suivi public
    prenom                 VARCHAR(80)   NOT NULL,
    nom                    VARCHAR(80)   NOT NULL,
    email                  VARCHAR(254)  NOT NULL,
    telephone              VARCHAR(30)   NOT NULL,
    fonction               VARCHAR(150)  NOT NULL,
    organisation           VARCHAR(150)  NOT NULL,
    type_organisation      VARCHAR(40)   NOT NULL,
    taille_equipe          VARCHAR(20)   NOT NULL,
    pays_code              CHAR(2)       NOT NULL REFERENCES pays (code_iso2),
    categorie_code         VARCHAR(20)   NOT NULL REFERENCES categorie_membre (code),
    motivation             TEXT          NOT NULL,
    consentement_annuaire  BOOLEAN       NOT NULL DEFAULT FALSE,
    statut                 VARCHAR(12)   NOT NULL DEFAULT 'NOUVELLE'
                           CHECK (statut IN ('NOUVELLE', 'EN_EXAMEN', 'COMPLEMENT', 'VALIDEE', 'REFUSEE')),
    note_interne           TEXT,                            -- visible du bureau seulement
    message_candidat       TEXT,                            -- affiché sur la page de suivi
    traitee_par            UUID          REFERENCES compte_utilisateur (id),
    traitee_le             TIMESTAMPTZ,
    membre_id              UUID          UNIQUE REFERENCES membre (id),  -- fiche créée à la validation
    soumise_le             TIMESTAMPTZ   NOT NULL DEFAULT now(),
    modifie_le             TIMESTAMPTZ   NOT NULL DEFAULT now(),
    version                INTEGER       NOT NULL DEFAULT 0,
    CHECK (statut <> 'VALIDEE' OR membre_id IS NOT NULL)
);
CREATE INDEX ix_demande_adhesion_statut ON demande_adhesion (statut, soumise_le DESC);
CREATE INDEX ix_demande_adhesion_email ON demande_adhesion (lower(email));

-- Commissions cochées dans le formulaire.
CREATE TABLE demande_commission (
    demande_id     UUID  NOT NULL REFERENCES demande_adhesion (id) ON DELETE CASCADE,
    commission_id  UUID  NOT NULL REFERENCES commission (id),
    PRIMARY KEY (demande_id, commission_id)
);

-- Historique des statuts : alimente la frise de la page « Suivre ma demande ».
CREATE TABLE historique_demande (
    id                UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    demande_id        UUID          NOT NULL REFERENCES demande_adhesion (id) ON DELETE CASCADE,
    ancien_statut     VARCHAR(12),
    nouveau_statut    VARCHAR(12)   NOT NULL,
    commentaire       TEXT,
    visible_candidat  BOOLEAN       NOT NULL DEFAULT TRUE,
    auteur_id         UUID          REFERENCES compte_utilisateur (id),
    cree_le           TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX ix_historique_demande ON historique_demande (demande_id, cree_le);


-- -----------------------------------------------------------------------------
-- 7. Cotisations et paiements
-- -----------------------------------------------------------------------------

-- Une cotisation par membre et par année.
CREATE TABLE cotisation (
    id              UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
    membre_id       UUID           NOT NULL REFERENCES membre (id),
    annee           SMALLINT       NOT NULL CHECK (annee BETWEEN 2026 AND 2100),
    categorie_code  VARCHAR(20)    NOT NULL REFERENCES categorie_membre (code), -- catégorie au moment de l'appel
    montant         NUMERIC(10,2)  NOT NULL CHECK (montant >= 0),
    devise          CHAR(3)        NOT NULL DEFAULT 'USD',
    echeance        DATE           NOT NULL,
    statut          VARCHAR(10)    NOT NULL DEFAULT 'DUE' CHECK (statut IN ('DUE', 'EN_ATTENTE', 'PAYEE', 'EXONEREE')),
    payee_le        TIMESTAMPTZ,
    cree_le         TIMESTAMPTZ    NOT NULL DEFAULT now(),
    modifie_le      TIMESTAMPTZ    NOT NULL DEFAULT now(),
    version         INTEGER        NOT NULL DEFAULT 0,
    UNIQUE (membre_id, annee),
    CHECK (statut <> 'PAYEE' OR payee_le IS NOT NULL)
);
CREATE INDEX ix_cotisation_statut ON cotisation (annee, statut);

CREATE TABLE paiement (
    id                     UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
    cotisation_id          UUID           NOT NULL REFERENCES cotisation (id),
    montant                NUMERIC(10,2)  NOT NULL CHECK (montant > 0),
    devise                 CHAR(3)        NOT NULL DEFAULT 'USD',
    moyen                  VARCHAR(15)    NOT NULL CHECK (moyen IN ('MOBILE_MONEY', 'VIREMENT', 'CARTE')),
    prestataire            VARCHAR(40),                   -- Orange Money, Wave, Stripe, banque...
    reference_prestataire  VARCHAR(100),                  -- identifiant de transaction chez le prestataire
    telephone_payeur       VARCHAR(30),
    statut                 VARCHAR(12)    NOT NULL DEFAULT 'EN_ATTENTE' CHECK (statut IN ('EN_ATTENTE', 'REUSSI', 'ECHOUE', 'REMBOURSE')),
    confirme_par           UUID           REFERENCES compte_utilisateur (id),  -- trésorier qui valide un virement
    confirme_le            TIMESTAMPTZ,
    cree_le                TIMESTAMPTZ    NOT NULL DEFAULT now(),
    modifie_le             TIMESTAMPTZ    NOT NULL DEFAULT now(),
    version                INTEGER        NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX ux_paiement_reference ON paiement (prestataire, reference_prestataire) WHERE reference_prestataire IS NOT NULL;
CREATE INDEX ix_paiement_cotisation ON paiement (cotisation_id);

CREATE SEQUENCE recu_numero_seq START 1;

CREATE TABLE recu (
    id           UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    paiement_id  UUID          NOT NULL UNIQUE REFERENCES paiement (id),
    numero       VARCHAR(20)   NOT NULL UNIQUE,           -- 'REC-2027-0001'
    fichier_id   UUID          REFERENCES fichier (id),    -- reçu PDF généré
    emis_le      TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE TABLE relance_cotisation (
    id             UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    cotisation_id  UUID          NOT NULL REFERENCES cotisation (id) ON DELETE CASCADE,
    canal          VARCHAR(10)   NOT NULL CHECK (canal IN ('EMAIL', 'SMS')),
    envoyee_par    UUID          REFERENCES compte_utilisateur (id),
    envoyee_le     TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX ix_relance_cotisation ON relance_cotisation (cotisation_id, envoyee_le DESC);


-- -----------------------------------------------------------------------------
-- 8. Événements
-- -----------------------------------------------------------------------------

CREATE TABLE evenement (
    id               UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    slug             VARCHAR(100)  NOT NULL UNIQUE,
    type             VARCHAR(20)   NOT NULL CHECK (type IN ('ASSEMBLEE_GENERALE', 'SESSION_BUREAU', 'WEBINAIRE', 'ATELIER', 'FORUM')),
    titre_fr         VARCHAR(200)  NOT NULL,
    titre_en         VARCHAR(200),
    resume_fr        TEXT          NOT NULL,
    resume_en        TEXT,
    debut            TIMESTAMPTZ   NOT NULL,
    fin              TIMESTAMPTZ,
    fuseau_horaire   VARCHAR(40)   NOT NULL DEFAULT 'Africa/Conakry', -- pour afficher l'heure locale
    lieu             VARCHAR(200)  NOT NULL,
    en_ligne         BOOLEAN       NOT NULL DEFAULT FALSE,
    lien_visio       VARCHAR(500),                         -- envoyé aux inscrits la veille
    places           INTEGER       CHECK (places IS NULL OR places > 0), -- NULL = sans limite
    reserve_membres  BOOLEAN       NOT NULL DEFAULT FALSE,
    statut           VARCHAR(10)   NOT NULL DEFAULT 'BROUILLON' CHECK (statut IN ('BROUILLON', 'PUBLIE', 'ANNULE')),
    couverture_id    UUID          REFERENCES fichier (id) ON DELETE SET NULL,
    cree_par         UUID          REFERENCES compte_utilisateur (id),
    cree_le          TIMESTAMPTZ   NOT NULL DEFAULT now(),
    modifie_le       TIMESTAMPTZ   NOT NULL DEFAULT now(),
    version          INTEGER       NOT NULL DEFAULT 0,
    CHECK (fin IS NULL OR fin >= debut)
);
CREATE INDEX ix_evenement_agenda ON evenement (debut) WHERE statut = 'PUBLIE';

CREATE TABLE programme_evenement (
    id            UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    evenement_id  UUID          NOT NULL REFERENCES evenement (id) ON DELETE CASCADE,
    ordre         SMALLINT      NOT NULL,
    heure         VARCHAR(10)   NOT NULL,                  -- '09:00'
    libelle_fr    VARCHAR(200)  NOT NULL,
    libelle_en    VARCHAR(200),
    UNIQUE (evenement_id, ordre)
);

CREATE TABLE intervenant (
    id            UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    evenement_id  UUID          NOT NULL REFERENCES evenement (id) ON DELETE CASCADE,
    ordre         SMALLINT      NOT NULL DEFAULT 0,
    nom           VARCHAR(150)  NOT NULL,                  -- personne, commission ou institution
    affiliation   VARCHAR(150),
    membre_id     UUID          REFERENCES membre (id) ON DELETE SET NULL
);
CREATE INDEX ix_intervenant ON intervenant (evenement_id, ordre);

-- Inscription d'un membre, ou d'un invité si l'événement est public.
CREATE TABLE inscription_evenement (
    id                   UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    evenement_id         UUID          NOT NULL REFERENCES evenement (id) ON DELETE CASCADE,
    membre_id            UUID          REFERENCES membre (id) ON DELETE CASCADE,
    invite_nom           VARCHAR(160),
    invite_email         VARCHAR(254),
    invite_organisation  VARCHAR(150),
    statut               VARCHAR(14)   NOT NULL DEFAULT 'CONFIRMEE' CHECK (statut IN ('CONFIRMEE', 'LISTE_ATTENTE', 'ANNULEE')),
    code_badge           VARCHAR(40)   NOT NULL UNIQUE,     -- contenu du QR code du badge d'entrée
    arrivee_le           TIMESTAMPTZ,                       -- passage à l'accueil
    cree_le              TIMESTAMPTZ   NOT NULL DEFAULT now(),
    modifie_le           TIMESTAMPTZ   NOT NULL DEFAULT now(),
    CHECK ((membre_id IS NOT NULL) <> (invite_email IS NOT NULL))  -- soit un membre, soit un invité
);
CREATE UNIQUE INDEX ux_inscription_membre ON inscription_evenement (evenement_id, membre_id) WHERE membre_id IS NOT NULL;
CREATE UNIQUE INDEX ux_inscription_invite ON inscription_evenement (evenement_id, lower(invite_email)) WHERE invite_email IS NOT NULL;
CREATE INDEX ix_inscription_membre ON inscription_evenement (membre_id) WHERE membre_id IS NOT NULL;


-- -----------------------------------------------------------------------------
-- 9. Contenus : actualités, documents, galerie, bureau, partenaires, contact
-- -----------------------------------------------------------------------------

CREATE TABLE actualite (
    id             UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    slug           VARCHAR(120)  NOT NULL UNIQUE,
    categorie      VARCHAR(40)   NOT NULL,                 -- Réseau, Commissions, Pays, Partenariats...
    titre_fr       VARCHAR(200)  NOT NULL,
    titre_en       VARCHAR(200),
    extrait_fr     VARCHAR(400)  NOT NULL,
    extrait_en     VARCHAR(400),
    contenu_fr     TEXT          NOT NULL,                 -- Markdown
    contenu_en     TEXT,
    couverture_id  UUID          REFERENCES fichier (id) ON DELETE SET NULL,
    ton            VARCHAR(10)   NOT NULL DEFAULT 'DEFAUT' CHECK (ton IN ('DEFAUT', 'VERT', 'OR')),
    statut         VARCHAR(10)   NOT NULL DEFAULT 'BROUILLON' CHECK (statut IN ('BROUILLON', 'PUBLIEE', 'ARCHIVEE')),
    publiee_le     TIMESTAMPTZ,
    auteur_id      UUID          REFERENCES compte_utilisateur (id),
    cree_le        TIMESTAMPTZ   NOT NULL DEFAULT now(),
    modifie_le     TIMESTAMPTZ   NOT NULL DEFAULT now(),
    version        INTEGER       NOT NULL DEFAULT 0,
    CHECK (statut <> 'PUBLIEE' OR publiee_le IS NOT NULL)
);
CREATE INDEX ix_actualite_publiee ON actualite (publiee_le DESC) WHERE statut = 'PUBLIEE';

-- Documents : publics (page Ressources), réservés aux membres, ou à une commission.
CREATE TABLE document (
    id             UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    titre_fr       VARCHAR(200)  NOT NULL,
    titre_en       VARCHAR(200),
    resume_fr      VARCHAR(500),
    resume_en      VARCHAR(500),
    categorie      VARCHAR(20)   NOT NULL CHECK (categorie IN ('STRATEGIE', 'COMPTE_RENDU', 'GUIDE', 'STATUTS', 'ETUDE')),
    acces          VARCHAR(12)   NOT NULL DEFAULT 'MEMBRES' CHECK (acces IN ('PUBLIC', 'MEMBRES', 'COMMISSION')),
    commission_id  UUID          REFERENCES commission (id) ON DELETE SET NULL,
    fichier_id     UUID          NOT NULL REFERENCES fichier (id),
    nombre_pages   SMALLINT      CHECK (nombre_pages IS NULL OR nombre_pages > 0),
    date_document  DATE          NOT NULL,
    statut         VARCHAR(10)   NOT NULL DEFAULT 'PUBLIE' CHECK (statut IN ('BROUILLON', 'PUBLIE', 'ARCHIVE')),
    depose_par     UUID          REFERENCES compte_utilisateur (id),
    cree_le        TIMESTAMPTZ   NOT NULL DEFAULT now(),
    modifie_le     TIMESTAMPTZ   NOT NULL DEFAULT now(),
    version        INTEGER       NOT NULL DEFAULT 0,
    CHECK (acces <> 'COMMISSION' OR commission_id IS NOT NULL)
);
CREATE INDEX ix_document_liste ON document (acces, date_document DESC) WHERE statut = 'PUBLIE';
CREATE INDEX ix_document_commission ON document (commission_id) WHERE commission_id IS NOT NULL;

ALTER TABLE reunion_commission
    ADD CONSTRAINT fk_reunion_compte_rendu FOREIGN KEY (compte_rendu_id) REFERENCES document (id) ON DELETE SET NULL;

-- Trace de chaque lecture ou téléchargement d'un document (va avec le filigrane nominatif).
CREATE TABLE consultation_document (
    id           BIGINT        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    document_id  UUID          NOT NULL REFERENCES document (id) ON DELETE CASCADE,
    compte_id    UUID          NOT NULL REFERENCES compte_utilisateur (id),
    action       VARCHAR(14)   NOT NULL CHECK (action IN ('LECTURE', 'TELECHARGEMENT')),
    ip           INET,
    date_heure   TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX ix_consultation_document ON consultation_document (document_id, date_heure DESC);

CREATE TABLE album (
    id                   UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    slug                 VARCHAR(120)  NOT NULL UNIQUE,
    titre_fr             VARCHAR(200)  NOT NULL,
    titre_en             VARCHAR(200),
    resume_fr            VARCHAR(500),
    resume_en            VARCHAR(500),
    date_album           DATE          NOT NULL,
    lieu                 VARCHAR(150)  NOT NULL,
    evenement_id         UUID          REFERENCES evenement (id) ON DELETE SET NULL,  -- album d'un événement
    photo_couverture_id  UUID,                                 -- FK ajoutée après photo
    publie               BOOLEAN       NOT NULL DEFAULT FALSE,
    cree_par             UUID          REFERENCES compte_utilisateur (id),
    cree_le              TIMESTAMPTZ   NOT NULL DEFAULT now(),
    modifie_le           TIMESTAMPTZ   NOT NULL DEFAULT now(),
    version              INTEGER       NOT NULL DEFAULT 0
);
CREATE INDEX ix_album_date ON album (date_album DESC) WHERE publie;

CREATE TABLE photo (
    id           UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    album_id     UUID          NOT NULL REFERENCES album (id) ON DELETE CASCADE,
    fichier_id   UUID          NOT NULL REFERENCES fichier (id),
    legende_fr   VARCHAR(255),                              -- sert aussi de texte alternatif
    legende_en   VARCHAR(255),
    ordre        SMALLINT      NOT NULL DEFAULT 0,
    largeur_px   INTEGER,
    hauteur_px   INTEGER,
    cree_le      TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX ix_photo_album ON photo (album_id, ordre);

ALTER TABLE album
    ADD CONSTRAINT fk_album_photo_couverture FOREIGN KEY (photo_couverture_id) REFERENCES photo (id) ON DELETE SET NULL;

-- Sièges du bureau exécutif (27 postes), occupés ou non.
CREATE TABLE siege_bureau (
    id             UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    groupe         VARCHAR(40)   NOT NULL,                -- Présidence, Secrétariat, Trésorerie...
    titre          VARCHAR(120)  NOT NULL,                -- Président, Premier vice-président...
    ordre          SMALLINT      NOT NULL,
    membre_id      UUID          REFERENCES membre (id) ON DELETE SET NULL, -- titulaire actuel
    debut_mandat   DATE,
    fin_mandat     DATE,
    modifie_le     TIMESTAMPTZ   NOT NULL DEFAULT now(),
    version        INTEGER       NOT NULL DEFAULT 0,
    UNIQUE (groupe, ordre),
    CHECK (fin_mandat IS NULL OR debut_mandat IS NULL OR fin_mandat > debut_mandat)
);

CREATE TABLE partenaire (
    id          UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    nom         VARCHAR(150)  NOT NULL,
    formule     VARCHAR(15)   NOT NULL CHECK (formule IN ('OR', 'ARGENT', 'BRONZE', 'INSTITUTIONNEL')),
    logo_id     UUID          REFERENCES fichier (id) ON DELETE SET NULL,
    site_web    VARCHAR(255),
    depuis      DATE,
    actif       BOOLEAN       NOT NULL DEFAULT TRUE,
    ordre       SMALLINT      NOT NULL DEFAULT 0,
    cree_le     TIMESTAMPTZ   NOT NULL DEFAULT now(),
    modifie_le  TIMESTAMPTZ   NOT NULL DEFAULT now(),
    version     INTEGER       NOT NULL DEFAULT 0
);

-- Formulaire « Devenir partenaire »
CREATE TABLE demande_partenariat (
    id             UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation   VARCHAR(150)  NOT NULL,
    nom_contact    VARCHAR(150)  NOT NULL,
    email          VARCHAR(254)  NOT NULL,
    formule        VARCHAR(15)   NOT NULL CHECK (formule IN ('OR', 'ARGENT', 'BRONZE', 'INSTITUTIONNEL')),
    message        TEXT,
    statut         VARCHAR(12)   NOT NULL DEFAULT 'NOUVELLE' CHECK (statut IN ('NOUVELLE', 'CONTACTEE', 'CONVERTIE', 'DECLINEE')),
    partenaire_id  UUID          REFERENCES partenaire (id) ON DELETE SET NULL,  -- partenaire créé si convertie
    traitee_par    UUID          REFERENCES compte_utilisateur (id),
    traitee_le     TIMESTAMPTZ,
    cree_le        TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX ix_demande_partenariat_statut ON demande_partenariat (statut, cree_le DESC);

-- Formulaire « Nous écrire »
CREATE TABLE message_contact (
    id          UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    nom         VARCHAR(150)  NOT NULL,
    email       VARCHAR(254)  NOT NULL,
    sujet       VARCHAR(60)   NOT NULL,
    contenu     TEXT          NOT NULL,
    statut      VARCHAR(10)   NOT NULL DEFAULT 'NOUVEAU' CHECK (statut IN ('NOUVEAU', 'REPONDU', 'CLOS', 'SPAM')),
    traite_par  UUID          REFERENCES compte_utilisateur (id),
    ip          INET,
    cree_le     TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX ix_message_contact_statut ON message_contact (statut, cree_le DESC);


-- -----------------------------------------------------------------------------
-- 10. Notifications, e-mails et paramètres
-- -----------------------------------------------------------------------------

CREATE TABLE notification (
    id         UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    compte_id  UUID          NOT NULL REFERENCES compte_utilisateur (id) ON DELETE CASCADE,
    type       VARCHAR(30)   NOT NULL,                    -- NOUVEAU_DOCUMENT, NOUVEAU_MESSAGE, STATUT_DEMANDE, COTISATION_DUE...
    titre      VARCHAR(200)  NOT NULL,
    lien       VARCHAR(300),                              -- route du front, ex. /espace-membre/documents?doc=...
    lue_le     TIMESTAMPTZ,
    cree_le    TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX ix_notification_compte ON notification (compte_id, cree_le DESC);
CREATE INDEX ix_notification_non_lue ON notification (compte_id) WHERE lue_le IS NULL;

-- File d'envoi des e-mails : écrite dans la même transaction que l'action, envoyée par une tâche planifiée.
CREATE TABLE email_a_envoyer (
    id               UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    destinataire     VARCHAR(254)  NOT NULL,
    modele           VARCHAR(60)   NOT NULL,              -- demande-recue, demande-validee, recu...
    langue           CHAR(2)       NOT NULL DEFAULT 'fr' CHECK (langue IN ('fr', 'en')),
    donnees          JSONB         NOT NULL DEFAULT '{}',
    statut           VARCHAR(10)   NOT NULL DEFAULT 'EN_ATTENTE' CHECK (statut IN ('EN_ATTENTE', 'ENVOYE', 'ECHEC')),
    tentatives       SMALLINT      NOT NULL DEFAULT 0,
    derniere_erreur  TEXT,
    envoyer_apres    TIMESTAMPTZ   NOT NULL DEFAULT now(),
    envoye_le        TIMESTAMPTZ,
    cree_le          TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX ix_email_a_envoyer ON email_a_envoyer (envoyer_apres) WHERE statut = 'EN_ATTENTE';

-- Paramètres modifiables depuis le back-office, ex. cle = 'apparence' (thème, bandeau, menu, pied de page).
CREATE TABLE parametre_site (
    cle          VARCHAR(60)   PRIMARY KEY,
    valeur       JSONB         NOT NULL,
    modifie_par  UUID          REFERENCES compte_utilisateur (id),
    modifie_le   TIMESTAMPTZ   NOT NULL DEFAULT now(),
    version      INTEGER       NOT NULL DEFAULT 0
);


-- -----------------------------------------------------------------------------
-- 11. Audit (lecture seule une fois écrit)
-- -----------------------------------------------------------------------------

CREATE TABLE journal_audit (
    id             BIGINT        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    date_heure     TIMESTAMPTZ   NOT NULL DEFAULT now(),
    auteur_id      UUID          REFERENCES compte_utilisateur (id) ON DELETE SET NULL,
    auteur_email   VARCHAR(254)  NOT NULL,                -- recopié : reste lisible si le compte disparaît ; 'visiteur'
    auteur_role    VARCHAR(30)   NOT NULL,
    categorie      VARCHAR(12)   NOT NULL CHECK (categorie IN ('CONNEXION', 'ADHESION', 'MEMBRE', 'CONTENU', 'PAIEMENT', 'APPARENCE', 'ACCES')),
    action         VARCHAR(120)  NOT NULL,                -- « Demande validée »
    cible_type     VARCHAR(40),                           -- DEMANDE_ADHESION, MEMBRE, DOCUMENT...
    cible_id       VARCHAR(64),
    cible_libelle  VARCHAR(200)  NOT NULL,
    resultat       VARCHAR(8)    NOT NULL DEFAULT 'OK' CHECK (resultat IN ('OK', 'REFUSE', 'ERREUR')),
    ip             INET,
    user_agent     VARCHAR(400),
    details        JSONB
);
CREATE INDEX ix_journal_audit_date ON journal_audit (date_heure DESC);
CREATE INDEX ix_journal_audit_categorie ON journal_audit (categorie, date_heure DESC);
CREATE INDEX ix_journal_audit_auteur ON journal_audit (auteur_id, date_heure DESC);

CREATE FUNCTION interdire_modif_audit() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'journal_audit est en lecture seule : % interdit', TG_OP;
END;
$$;

CREATE TRIGGER trg_journal_audit_lecture_seule
    BEFORE UPDATE OR DELETE ON journal_audit
    FOR EACH ROW EXECUTE FUNCTION interdire_modif_audit();

-- Appels à l'API (onglets « Appels API » et « Santé de l'API »). Purge conseillée après 90 jours.
CREATE TABLE journal_api (
    id           BIGINT        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    date_heure   TIMESTAMPTZ   NOT NULL DEFAULT now(),
    methode      VARCHAR(7)    NOT NULL CHECK (methode IN ('GET', 'POST', 'PUT', 'PATCH', 'DELETE')),
    route        VARCHAR(150)  NOT NULL,                  -- modèle de route : /api/members/{id}
    statut_http  SMALLINT      NOT NULL,
    duree_ms     INTEGER       NOT NULL CHECK (duree_ms >= 0),
    compte_id    UUID          REFERENCES compte_utilisateur (id) ON DELETE SET NULL,
    ip           INET
);
CREATE INDEX ix_journal_api_date ON journal_api (date_heure DESC);
CREATE INDEX ix_journal_api_route ON journal_api (route, date_heure DESC);


-- -----------------------------------------------------------------------------
-- 12. Vues calculées
-- -----------------------------------------------------------------------------

-- Statut de cotisation affiché partout (« À jour », « En retard », « Non payée ») :
-- calculé à partir de la cotisation de l'année en cours, jamais stocké sur le membre.
CREATE VIEW v_statut_cotisation_membre AS
SELECT m.id AS membre_id,
       c.annee,
       c.statut AS statut_cotisation,
       CASE
           WHEN c.statut IN ('PAYEE', 'EXONEREE') THEN 'A_JOUR'
           WHEN c.id IS NULL THEN 'NON_PAYEE'
           WHEN c.echeance < CURRENT_DATE THEN 'EN_RETARD'
           ELSE 'NON_PAYEE'
       END AS statut
FROM membre m
LEFT JOIN cotisation c
       ON c.membre_id = m.id
      AND c.annee = EXTRACT(YEAR FROM CURRENT_DATE)::SMALLINT;

-- Nombre de membres actifs par commission (cartes « 13 membres »).
CREATE VIEW v_effectif_commission AS
SELECT mc.commission_id,
       count(*) FILTER (WHERE m.statut = 'ACTIF') AS nombre_membres
FROM membre_commission mc
JOIN membre m ON m.id = mc.membre_id
GROUP BY mc.commission_id;

-- Messages non lus par membre et par commission (pastilles de l'espace membre).
CREATE VIEW v_non_lus_commission AS
SELECT mc.membre_id,
       mc.commission_id,
       count(msg.id) AS non_lus
FROM membre_commission mc
LEFT JOIN lecture_commission lc
       ON lc.commission_id = mc.commission_id AND lc.membre_id = mc.membre_id
LEFT JOIN message_commission msg
       ON msg.commission_id = mc.commission_id
      AND msg.supprime_le IS NULL
      AND msg.auteur_id <> mc.membre_id
      AND msg.cree_le > COALESCE(lc.lu_jusqu_au, mc.rejoint_le)
GROUP BY mc.membre_id, mc.commission_id;

-- Chiffres clés de la page d'accueil.
CREATE VIEW v_chiffres_cles AS
SELECT (SELECT count(DISTINCT pays_code) FROM membre WHERE statut = 'ACTIF') AS pays,
       (SELECT count(*) FROM membre WHERE statut = 'ACTIF')                  AS membres,
       (SELECT count(DISTINCT p.sous_region_code)
          FROM membre m JOIN pays p ON p.code_iso2 = m.pays_code
         WHERE m.statut = 'ACTIF')                                          AS sous_regions,
       (SELECT count(*) FROM siege_bureau)                                  AS sieges_bureau;
