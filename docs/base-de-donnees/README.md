# Base de données RALSN (PostgreSQL 16, Flyway)

Entités, colonnes et valeurs nommées en français (snake_case, sans accents).

- `V1__schema.sql` : 42 tables, 4 vues, contraintes et index.
- `V2__referentiels.sql` : 5 sous-régions, 55 pays de l'UA, 5 catégories de membres,
  6 commissions et leurs thèmes, 27 sièges du bureau, paramètres d'apparence par défaut.
- `mld/` : modèles logiques de données (notation pied-de-corbeau), en SVG (à agrandir sans perte) et PNG :
  - `mld-global-cles` : les 42 tables avec leurs clés et toutes les relations, par module ;
  - `mld-global-complet` : toutes les colonnes de toutes les tables ;
  - un MLD par module (comptes, membres et adhésions, référentiels, commissions,
    cotisations, événements, contenus, fichiers/notifications/audit).

Les MLD sont générés à partir de la base créée par `V1__schema.sql` : ils correspondent exactement au SQL.

Dans le projet Spring Boot, copier les deux fichiers SQL dans `src/main/resources/db/migration/`
et mettre `spring.jpa.hibernate.ddl-auto=validate`.

Les deux scripts ont été exécutés et testés sur PostgreSQL : création, données de référence,
parcours d'adhésion complet, et refus des cas interdits (e-mail en double, deux responsables
dans une commission, deux cotisations la même année, modification du journal d'audit...).

Documentation complète : document « RALSN — Modélisation de la base de données ».
