-- =============================================================================
-- RALSN : données de référence (migration Flyway V2)
-- Sous-régions, 55 États membres de l'Union africaine, catégories de membres,
-- six commissions et leurs thèmes, 27 sièges du bureau, réglages par défaut.
-- Les montants [MONTANT] du front restent à NULL : à renseigner par le bureau.
-- =============================================================================

INSERT INTO sous_region (code, nom_fr, nom_en, ordre) VALUES
    ('NORD',   'Afrique du Nord',   'North Africa',   1),
    ('OUEST',    'Afrique de l''Ouest', 'West Africa',  2),
    ('CENTRE', 'Afrique centrale',  'Central Africa', 3),
    ('EST',    'Afrique de l''Est', 'East Africa',    4),
    ('AUSTRALE',   'Afrique australe',  'Southern Africa', 5);

INSERT INTO pays (code_iso2, nom_fr, nom_en, sous_region_code) VALUES
    -- Afrique du Nord (7)
    ('DZ', 'Algérie', 'Algeria', 'NORD'),
    ('EG', 'Égypte', 'Egypt', 'NORD'),
    ('LY', 'Libye', 'Libya', 'NORD'),
    ('MA', 'Maroc', 'Morocco', 'NORD'),
    ('MR', 'Mauritanie', 'Mauritania', 'NORD'),
    ('EH', 'République arabe sahraouie démocratique', 'Sahrawi Arab Democratic Republic', 'NORD'),
    ('TN', 'Tunisie', 'Tunisia', 'NORD'),
    -- Afrique de l'Ouest (15)
    ('BJ', 'Bénin', 'Benin', 'OUEST'),
    ('BF', 'Burkina Faso', 'Burkina Faso', 'OUEST'),
    ('CV', 'Cabo Verde', 'Cabo Verde', 'OUEST'),
    ('CI', 'Côte d''Ivoire', 'Côte d''Ivoire', 'OUEST'),
    ('GM', 'Gambie', 'Gambia', 'OUEST'),
    ('GH', 'Ghana', 'Ghana', 'OUEST'),
    ('GN', 'Guinée', 'Guinea', 'OUEST'),
    ('GW', 'Guinée-Bissau', 'Guinea-Bissau', 'OUEST'),
    ('LR', 'Liberia', 'Liberia', 'OUEST'),
    ('ML', 'Mali', 'Mali', 'OUEST'),
    ('NE', 'Niger', 'Niger', 'OUEST'),
    ('NG', 'Nigeria', 'Nigeria', 'OUEST'),
    ('SN', 'Sénégal', 'Senegal', 'OUEST'),
    ('SL', 'Sierra Leone', 'Sierra Leone', 'OUEST'),
    ('TG', 'Togo', 'Togo', 'OUEST'),
    -- Afrique centrale (9)
    ('BI', 'Burundi', 'Burundi', 'CENTRE'),
    ('CM', 'Cameroun', 'Cameroon', 'CENTRE'),
    ('CF', 'Centrafrique', 'Central African Republic', 'CENTRE'),
    ('CG', 'Congo', 'Congo', 'CENTRE'),
    ('GA', 'Gabon', 'Gabon', 'CENTRE'),
    ('GQ', 'Guinée équatoriale', 'Equatorial Guinea', 'CENTRE'),
    ('CD', 'République démocratique du Congo', 'Democratic Republic of the Congo', 'CENTRE'),
    ('ST', 'Sao Tomé-et-Principe', 'São Tomé and Príncipe', 'CENTRE'),
    ('TD', 'Tchad', 'Chad', 'CENTRE'),
    -- Afrique de l'Est (14)
    ('KM', 'Comores', 'Comoros', 'EST'),
    ('DJ', 'Djibouti', 'Djibouti', 'EST'),
    ('ER', 'Érythrée', 'Eritrea', 'EST'),
    ('ET', 'Éthiopie', 'Ethiopia', 'EST'),
    ('KE', 'Kenya', 'Kenya', 'EST'),
    ('MG', 'Madagascar', 'Madagascar', 'EST'),
    ('MU', 'Maurice', 'Mauritius', 'EST'),
    ('UG', 'Ouganda', 'Uganda', 'EST'),
    ('RW', 'Rwanda', 'Rwanda', 'EST'),
    ('SC', 'Seychelles', 'Seychelles', 'EST'),
    ('SO', 'Somalie', 'Somalia', 'EST'),
    ('SD', 'Soudan', 'Sudan', 'EST'),
    ('SS', 'Soudan du Sud', 'South Sudan', 'EST'),
    ('TZ', 'Tanzanie', 'Tanzania', 'EST'),
    -- Afrique australe (10)
    ('ZA', 'Afrique du Sud', 'South Africa', 'AUSTRALE'),
    ('AO', 'Angola', 'Angola', 'AUSTRALE'),
    ('BW', 'Botswana', 'Botswana', 'AUSTRALE'),
    ('SZ', 'Eswatini', 'Eswatini', 'AUSTRALE'),
    ('LS', 'Lesotho', 'Lesotho', 'AUSTRALE'),
    ('MW', 'Malawi', 'Malawi', 'AUSTRALE'),
    ('MZ', 'Mozambique', 'Mozambique', 'AUSTRALE'),
    ('NA', 'Namibie', 'Namibia', 'AUSTRALE'),
    ('ZM', 'Zambie', 'Zambia', 'AUSTRALE'),
    ('ZW', 'Zimbabwe', 'Zimbabwe', 'AUSTRALE');

INSERT INTO categorie_membre (code, libelle_fr, libelle_en, description_fr, cotisation_annuelle, ouverte_aux_demandes, ordre) VALUES
    ('TITULAIRE',  'Membre titulaire',   'Full member',      'Responsable national de la santé numérique en poste.', NULL, TRUE,  1),
    ('ANCIEN',     'Ancien responsable', 'Former director',  'Ancien directeur ou responsable de la santé numérique.', NULL, TRUE,  2),
    ('ASSOCIE',    'Membre associé',     'Associate member', 'Expert, adjoint ou cadre d''une équipe nationale.',      NULL, TRUE,  3),
    ('PARTENAIRE', 'Partenaire',         'Partner',          'Partenaire technique ou financier, institution.',      NULL, TRUE,  4),
    ('HONNEUR',    'Membre d''honneur',  'Honorary member',  'Sur proposition du bureau uniquement.',                0,    FALSE, 5);

INSERT INTO commission (slug, numero, nom_fr, nom_en, nom_court_fr, nom_court_en, mission_fr, icone, intitule_responsable) VALUES
    ('gouvernance',  1, 'Gouvernance électronique de la santé', 'Digital health governance', 'Gouvernance', 'Governance',
     'Aider les pays à piloter leur stratégie nationale de santé numérique : cadres juridiques, financement, suivi et évaluation.',
     'shield', 'Responsable du renforcement de la gouvernance électronique de la santé'),
    ('donnees',      2, 'Échange des données de santé', 'Health data exchange', 'Données', 'Data',
     'Faciliter l''interopérabilité des systèmes et l''application du guide continental d''échange des données de santé.',
     'share', 'Responsable de l''échange des données de santé'),
    ('competences',  3, 'Renforcement des compétences', 'Capacity building', 'Compétences', 'Skills',
     'Former les équipes nationales et partager les bonnes pratiques entre pays, dans un esprit de coopération Sud-Sud.',
     'graduation', 'Responsable du renforcement des compétences'),
    ('partenariats', 4, 'Partenariats et alignement', 'Partnerships and alignment', 'Partenariats', 'Partnerships',
     'Améliorer le dialogue entre gouvernements et partenaires techniques et financiers, et aligner leurs appuis sur les stratégies nationales.',
     'handshake', 'Premier vice-président'),
    ('communication', 5, 'Communication et visibilité', 'Communication and visibility', 'Communication', 'Communication',
     'Faire connaître le réseau, ses travaux et les réussites des pays membres.',
     'megaphone', 'Responsable de la communication'),
    ('anciens',      6, 'Communauté des anciens directeurs', 'Former directors community', 'Anciens', 'Alumni',
     'Garder l''expérience des anciens directeurs de santé numérique au service du continent et des nouveaux responsables.',
     'users', 'À désigner par le bureau');

INSERT INTO theme_commission (commission_id, libelle_fr, ordre)
SELECT c.id, t.label, t.pos
FROM (VALUES
    ('gouvernance', 'Stratégies nationales', 1), ('gouvernance', 'Cadres juridiques', 2),
    ('gouvernance', 'Financement durable', 3),   ('gouvernance', 'Indicateurs de suivi', 4),
    ('donnees', 'Interopérabilité', 1),          ('donnees', 'Normes et standards', 2),
    ('donnees', 'Protection des données', 3),    ('donnees', 'Registres nationaux', 4),
    ('competences', 'Formations', 1),            ('competences', 'Mentorat entre pays', 2),
    ('competences', 'Certifications', 3),        ('competences', 'Bourses et échanges', 4),
    ('partenariats', 'Coordination des donneurs', 1), ('partenariats', 'Africa CDC et OMS', 2),
    ('partenariats', 'Cartographie des appuis', 3),   ('partenariats', 'Plaidoyer', 4),
    ('communication', 'Site et réseaux sociaux', 1),  ('communication', 'Lettre trimestrielle', 2),
    ('communication', 'Relations presse', 3),
    ('anciens', 'Transmission', 1), ('anciens', 'Conseil aux pays', 2), ('anciens', 'Mémoire du réseau', 3)
) AS t(slug, label, pos)
JOIN commission c ON c.slug = t.slug;

INSERT INTO siege_bureau (groupe, titre, ordre) VALUES
    ('Présidence', 'Président', 1),
    ('Présidence', 'Premier vice-président', 2),
    ('Présidence', 'Deuxième vice-président', 3),
    ('Présidence', 'Troisième vice-président', 4),
    ('Présidence', 'Quatrième vice-président', 5),
    ('Secrétariat', 'Secrétaire général', 1),
    ('Secrétariat', 'Premier adjoint', 2),
    ('Secrétariat', 'Deuxième adjoint', 3),
    ('Trésorerie', 'Trésorier', 1),
    ('Trésorerie', 'Premier adjoint', 2),
    ('Trésorerie', 'Deuxième adjoint', 3),
    ('Communication', 'Responsable de la communication', 1),
    ('Communication', 'Premier adjoint', 2),
    ('Communication', 'Deuxième adjoint', 3),
    ('Communication', 'Troisième adjoint', 4),
    ('Renforcement des compétences', 'Responsable', 1),
    ('Renforcement des compétences', 'Premier adjoint', 2),
    ('Renforcement des compétences', 'Deuxième adjoint', 3),
    ('Renforcement des compétences', 'Troisième adjoint', 4),
    ('Gouvernance électronique de la santé', 'Responsable', 1),
    ('Gouvernance électronique de la santé', 'Premier adjoint', 2),
    ('Gouvernance électronique de la santé', 'Deuxième adjoint', 3),
    ('Gouvernance électronique de la santé', 'Troisième adjoint', 4),
    ('Échange des données de santé', 'Responsable', 1),
    ('Échange des données de santé', 'Premier adjoint', 2),
    ('Échange des données de santé', 'Deuxième adjoint', 3),
    ('Échange des données de santé', 'Troisième adjoint', 4);

-- Réglages d'apparence par défaut (même forme que AppearanceSettings dans le front).
INSERT INTO parametre_site (cle, valeur) VALUES
    ('apparence', '{
        "theme": "foret",
        "custom": {"primary": "#0b3b26", "accent": "#c9a43a"},
        "announce": {"enabled": true, "text": {"fr": "", "en": ""}, "linkLabel": {"fr": "", "en": ""}, "link": "/evenements/lancement-officiel-2027"},
        "header": {"ctaLabel": {"fr": "Devenir membre", "en": "Become a member"}, "showLogin": true, "showProgress": true, "showLangSwitch": true, "hiddenLinks": []},
        "footer": {"headline": {"fr": "", "en": ""}, "showCounter": true, "showRays": true, "socials": {"linkedin": "", "x": "", "youtube": ""}},
        "motion": true
    }'::jsonb);
