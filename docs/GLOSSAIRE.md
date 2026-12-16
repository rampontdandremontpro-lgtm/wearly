# Glossaire Wearly

Ce glossaire regroupe le vocabulaire utilisé dans le projet **Wearly**, l'application de
dressing virtuel. Il est organisé en trois catégories :

1. **Vocabulaire métier** — les mots du domaine (la mode, le dressing).
2. **Vocabulaire technique** — les mots du développement web et de la base de données.
3. **Vocabulaire 3D** — les mots liés à l'avatar et à l'essayage virtuel.

Chaque terme est défini de façon accessible à un étudiant et, lorsque c'est pertinent,
illustré par un exemple concret dans Wearly.

---

## 1. Vocabulaire métier

### Dressing
Ensemble des vêtements qu'une personne possède. Dans Wearly, le dressing est la liste
numérique de tous les vêtements enregistrés par l'utilisateur.
> *Exemple : « J'ai ajouté un jean et un t-shirt à mon dressing Wearly. »*

### Vêtement
Pièce d'habillement individuelle (un t-shirt, une robe, des baskets…). Dans la base de
données, un vêtement correspond à une ligne de la table `clothes`.
> *Exemple : le « T-shirt blanc » est un vêtement avec une catégorie, une marque, une
> taille et une ou plusieurs couleurs.*

### Catégorie
Famille dans laquelle on range un vêtement (Hauts, Bas, Chaussures, Accessoires…). Elle
permet de structurer et de filtrer le dressing.
> *Exemple : filtrer le dressing pour ne voir que les « Chaussures ».*

### Marque
Enseigne ou fabricant d'un vêtement (Nike, Zara, Levis…). Une marque est optionnelle pour
un vêtement : un vêtement peut ne pas en avoir.
> *Exemple : le « Jean bleu » n'a pas de marque enregistrée, le « T-shirt blanc » est de la
> marque « Marque demo ».*

### Couleur
Teinte associée à un vêtement. Dans Wearly, une couleur possède un nom **et** un code
hexadécimal (`#FFFFFF` pour le blanc), ce qui permettra plus tard de l'afficher à l'écran.
Un vêtement peut avoir **plusieurs** couleurs (table de jointure `clothing_colors`).
> *Exemple : le « Pull rayé » est à la fois blanc (`#FFFFFF`) et noir (`#202020`).*

### Tenue
Ensemble cohérent de vêtements choisis pour être portés ensemble. Dans la base, une tenue
est une ligne de la table `outfits` reliée à plusieurs vêtements via `outfit_clothes`.
> *Exemple : la tenue « Look casual » est composée du T-shirt blanc et du Jean bleu.*

### Lookbook
Album de tenues mises en scène, souvent sous forme de galerie d'images, pour s'inspirer ou
montrer ses compositions. Il s'agit d'une présentation visuelle des tenues enregistrées.
> *Dans Wearly, le lookbook correspondrait à la page qui affiche les tenues sauvegardées
> sous forme de vignettes.*

### Favori
Vêtement marqué comme « coup de cœur ». Un favori est un booléen (`is_favorite`) sur un
vêtement, qui permet de retrouver rapidement ses pièces préférées.
> *Exemple : marquer le T-shirt blanc comme favori pour le retrouver en un clic.*

### Avatar
Représentation numérique de l'utilisateur dans l'application. À terme, ce sera un modèle 3D
personnalisé. Dans la V1, l'avatar est une simple fiche (modèle de base « féminin » ou
« masculin », morphologie, couleur de peau).
> *Exemple : choisir un avatar de base féminin pour essayer virtuellement des vêtements.*

### Mensurations
Mesures du corps (taille, poids, tour de poitrine, tour de taille, tour de hanches). Elles
sont stockées dans la table `body_measurements` et serviront à adapter l'avatar à la
silhouette réelle de l'utilisateur.
> *Exemple : saisir 170 cm de taille et 75 cm de tour de taille pour ajuster l'avatar.*

### Morphologie
Forme générale de la silhouette, classée en types : A, V, H, X, O (triangle, triangle
inversé, rectangle, sablier, rond). La morphologie aide à personnaliser l'avatar et, plus
tard, à recommander des coupes adaptées.
> *Exemple : une morphologie « X » correspond à une silhouette en sablier.*

### Cabine d'essayage
Espace virtuel dans lequel l'utilisateur « essaie » des vêtements sur son avatar 3D.
C'est l'objectif à long terme de Wearly (V3) : superposer un vêtement 3D sur l'avatar.
> *Exemple : glisser une robe 3D sur l'avatar pour vérifier le rendu avant un achat.*

---

## 2. Vocabulaire technique

### Frontend
La « partie visible » d'une application : ce qui s'affiche dans le navigateur (pages,
boutons, formulaires). Dans Wearly, le frontend est une application **React** écrite en
**TypeScript**, construite avec **Vite** et stylée avec **Tailwind CSS**.

### Backend
La « partie serveur » de l'application : elle reçoit les requêtes du frontend, applique les
règles métier, dialogue avec la base de données et renvoie les données. Dans Wearly, le
backend est une API **Node.js/Express**.

### TypeScript
Surcouche de JavaScript qui ajoute le **typage statique** : on déclare le type des
variables (nombre, texte, objet…) et le compilateur détecte de nombreuses erreurs avant
l'exécution. Cela rend le code plus sûr et plus lisible.
> *Exemple : la fonction qui crée un vêtement attend un objet `{ name: string, categoryId:
> number, … }` ; appeler `createClothing("T-shirt")` déclenche une erreur de compilation.*

### API REST
Style d'architecture pour exposer les fonctionnalités du serveur sous forme de **routes
HTTP**. Chaque ressource (vêtement, tenue…) est manipulée via des URL et des verbes HTTP.
> *Exemple : `GET /api/clothes` liste les vêtements, `POST /api/clothes` en crée un,
> `DELETE /api/clothes/3` supprime le vêtement n°3.*

### CRUD
Acronyme de **Create, Read, Update, Delete** (créer, lire, modifier, supprimer). Ce sont les
quatre opérations de base sur une ressource.
> *Exemple : gérer le dressing, c'est faire le CRUD des vêtements.*

### JSON
**JavaScript Object Notation** : format texte léger pour échanger des données, constitué de
paires clé/valeur. C'est le format utilisé par l'API pour dialoguer avec le frontend.
> *Exemple : `{ "id": 1, "name": "T-shirt blanc", "size": "M" }`.*

### MySQL
Système de gestion de base de données **relationnelle** (SGBDR). Il stocke les données dans
des tables reliées entre elles et utilise le langage **SQL** pour les interroger.
> *Wearly stocke les vêtements, tenues, avatars, etc. dans une base MySQL nommée `wearly`.*

### Clé primaire (Primary Key)
Colonne (ou ensemble de colonnes) qui identifie **de façon unique** chaque ligne d'une
table. Elle ne peut pas être nulle ni dupliquée.
> *Exemple : `id` est la clé primaire de la table `clothes`.*

### Clé étrangère (Foreign Key)
Colonne qui référence la clé primaire d'une **autre** table pour établir un lien. Elle
garantit l'**intégrité référentielle** : on ne peut pas référencer un enregistrement
inexistant.
> *Exemple : `clothes.category_id` référence `categories.id`. Impossible d'affecter un
> vêtement à une catégorie qui n'existe pas.*

### Table de jointure
Table intermédiaire qui relie deux tables entre elles dans une relation **plusieurs-à-
plusieurs** (many-to-many). Elle contient typiquement deux clés étrangères.
> *Exemple : `clothing_colors` relie `clothes` et `colors` (un vêtement a plusieurs
> couleurs, une couleur est portée par plusieurs vêtements). De même, `outfit_clothes`
> relie `outfits` et `clothes`.*

### MCD (Modèle Conceptuel de Données)
Schéma de haut niveau qui décrit les **entités** (objets du domaine) et leurs
**associations**, sans se préoccuper de la technique. On parle d'entités comme `VÊTEMENT`,
`TENUE`, `COULEUR` et d'associations comme « posséder », « composer ».

### MLD (Modèle Logique de Données)
Traduction du MCD en un modèle plus proche de la base : on précise les tables, les clés
primaires, les clés étrangères et on transforme les associations many-to-many en tables de
jointure.

### MPD (Modèle Physique de Données)
Traduction du MLD pour un SGBD précis (ici MySQL/MariaDB) : types de colonnes (`INT`,
`VARCHAR`, `DECIMAL`…), contraintes (`NOT NULL`, `UNIQUE`, `CHECK`…), index et moteur de
stockage (`InnoDB`). C'est ce qui se concrétise dans le fichier `database/schema.sql`.

### Pool de connexions
Ensemble de connexions à la base de données créées à l'avance et réutilisées. Éviter de
rouvrir une connexion à chaque requête améliore les performances.
> *Wearly utilise un pool `mysql2/promise` côté backend.*

### CORS (Cross-Origin Resource Sharing)
Mécanisme de sécurité des navigateurs qui contrôle quelles origines (domaines/ports) peuvent
appeler une API. Le frontend (port 5173) et le backend (port 3000) étant des origines
différentes, le backend doit autoriser explicitement le frontend.

### Variable d'environnement
Valeur de configuration stockée en dehors du code (dans un fichier `.env`), comme les
identifiants de connexion. Elle évite de coder en dur des secrets dans les sources.
> *Exemple : `DB_PASSWORD` n'est jamais versionné dans Git.*

### `.gitignore`
Fichier qui liste les fichiers/dossiers à **exclure du versionnement Git** (dépendances,
secrets, fichiers de build).
> *Wearly y place `node_modules/`, les fichiers `.env` et les dossiers `dist/`.*

### Endpoint
Une route précise exposée par l'API, identifiable par une URL et une méthode HTTP.
> *Exemple : `GET /api/health` est l'endpoint de vérification de l'état du serveur.*

### SELECT 1
Requête SQL minimale qui renvoie `1`. Elle sert de **test de connexion** : si elle répond,
le serveur et la base de données communiquent correctement.
> *L'endpoint `/api/health` exécute `SELECT 1` pour vérifier MySQL.*

### ORM (Object-Relational Mapping)
Couche logicielle qui fait le lien entre les **objets** du code (classes TypeScript) et les
**tables** de la base relationnelle. Elle évite d'écrire du SQL à la main.
> *Wearly utilise TypeORM comme ORM : on manipule `Clothing` au lieu d'écrire `SELECT …`.*

### TypeORM
ORM TypeScript/JavaScript utilisé dans Wearly. Il s'appuie sur des **décorateurs**
(`@Entity`, `@Column`, `@ManyToOne`…) et le pilote `mysql2` pour dialoguer avec MariaDB.

### Entité (TypeORM)
Classe TypeScript associée à une table via `@Entity('nom_table')`. Chaque propriété
correspond à une colonne (`@Column`).
> *Exemple : la classe `Clothing` mappe la table `clothes`.*

### DataSource
Objet central de TypeORM représentant **une connexion à une base** : configuration
(type, hôte, identifiants) + liste des entités.
> *`backend/src/config/data-source.ts` définit le `DataSource` `mariadb` de Wearly.*

### Repository
Objet qui regroupe les opérations de lecture/écriture pour **une entité**
(`find`, `save`, `update`, `delete`…).
> *`clothes.repository.ts` fournit `findAll`, `findById`, `create`, `update`, `remove`.*

### EntityManager
« Super-repository » donnant accès à toutes les entités. Utilisé dans les **transactions**,
où toutes les écritures doivent passer par le même manager.

### QueryBuilder
API de TypeORM pour construire des requêtes complexes de façon programmatique
(joins, group by, verrouillage).
> *Utilisé pour détecter les tenues qui deviendraient vides lors d'une suppression.*

### Décorateur (TypeScript)
Fonction préfixée `@` appliquée à une classe/propriété pour y attacher des **métadonnées**.
TypeORM les lit pour construire le mapping objet ↔ table.

### Transaction
Ensemble d'écritures exécutées de façon **atomique** : tout réussit, ou tout est annulé
(rollback).
> *La création d'un vêtement et l'insertion de ses couleurs forment une transaction.*

### Verrouillage pessimiste
Mécanisme (`SELECT … FOR UPDATE`) qui pose un verrou sur une ligne pendant une
transaction pour empêcher des modifications concurrentes.
> *Wearly verrouille la ligne du propriétaire pour sérialiser les mutations du dressing.*

### Migration
Fichier versionné décrivant une évolution du schéma, appliqué explicitement. Préférée à
la **synchronisation** automatique, dangereuse en production.
> *Wearly utilise `synchronize: false` ; le schéma reste géré par `database/schema.sql`.*

### DTO (Data Transfer Object)
Contrat de données partagé, indépendant de TypeORM, décrivant une entité du domaine en
camelCase (`ClothingDto`, `OutfitDto`…).
> *Les DTOs vivent dans `shared/dtos/` et sont la source de vérité des types.*

### Input
Type décrivant le **corps d'une requête** entrante, dérivé d'un DTO via `Omit`/`Partial`/
`Pick` (`CreateClothingInput`, `UpdateClothingInput`…).

### Presenter
Type décrivant la **réponse** de l'API, sélectionnant explicitement les champs exposés
(`ClothingPresenter`, `ColorPresenter`…).

### Entity (entité)
Classe TypeORM qui mappe une table (`backend/src/entities/`). Elle n'est **jamais**
renvoyée telle quelle : un **mapper** la convertit en Presenter.

### Mapper
Fonction qui transforme une entité TypeORM en Presenter/DTO, en gérant relations, dates,
booléens, DECIMAL et valeurs nullables.
> *`toClothingPresenter` assemble le vêtement et son tableau `colors`.*

### Validator
Fonction qui valide une entrée HTTP (traitée comme `unknown`) **à l'exécution** : types,
champs autorisés, longueurs, identifiants, doublons…
> *Les types (`Omit`, `Partial`, `Pick`) ne suffisent pas : un JSON réseau est inconnu au runtime.*

### Omit / Partial / Pick
Utilitaires TypeScript qui **dérivent** un type d'un autre : `Omit<T, K>` retire des
propriétés, `Partial<T>` les rend facultatives, `Pick<T, K>` n'en garde que certaines.
> *`CreateClothingInput` utilise `Omit`, `UpdateClothingInput` = `Partial<…>`, les filtres
> et aperçus utilisent `Pick`.*

---

## 3. Vocabulaire 3D

> Ces notions concernent l'évolution 3D de Wearly (V2/V3). Les dépendances associées
> (Three.js, React Three Fiber, Drei, Blender, modèles GLB) **ne sont pas installées pour
> l'instant**.

### Mesh
Objet 3D de base : un « maillage » composé de **sommets** (points), **arêtes** (segments) et
**faces** (polygones) qui forment la surface d'un objet. Un avatar ou un vêtement 3D est un
ensemble de meshes.
> *Exemple : le corps de l'avatar est un mesh, le tissu d'une robe en est un autre.*

### Rigging
Action de créer un **squelette** (armature) à l'intérieur d'un modèle 3D pour pouvoir
l'animer ou le déformer de façon réaliste. C'est ce qui permettra à l'avatar de bouger.
> *Exemple : poser un avatar avant l'essayage repose sur son rigging.*

### Morph targets (blend shapes)
Technique qui permet de **déformer progressivement** un mesh entre plusieurs formes
préenregistrées. Elle est idéale pour ajuster une silhouette.
> *Exemple : modifier la largeur des épaules ou du ventre de l'avatar selon les
> mensurations saisies.*

### GLB
Format de fichier 3D (**GL Transmission Format, binaire**) conçu pour le web : il regroupe
géométrie, textures et animations dans un seul fichier léger. C'est le format retenu pour
les avatars et vêtements de Wearly.
> *Exemple : `avatar-feminin.glb` contient le modèle de l'avatar féminin.*

### Three.js
Bibliothèque JavaScript qui facilite le rendu 3D dans le navigateur grâce à **WebGL**, sans
avoir à écrire du code graphique bas niveau.
> *Three.js affichera la scène 3D de la cabine d'essayage.*

### React Three Fiber
Bibliothèque qui permet d'utiliser **Three.js dans React** en décrivant la scène 3D avec des
composants JSX, dans l'esprit déclaratif de React.

### Drei
Collection de composants et d'outils prêts à l'emploi pour **React Three Fiber** (caméras,
contrôles de rotation/zoom, environnement, chargement de modèles…).
> *Exemple : la rotation et le zoom de la cabine d'essayage utiliseront les contrôles Drei.*

### Clipping
Technique de rendu qui **coupe visuellement** un mesh selon un plan, pour ne montrer qu'une
partie d'un objet. Elle sert notamment à masquer une partie d'un vêtement qui « traverse »
le corps de l'avatar.
> *Exemple : éviter qu'une manche ne dépasse à travers le bras lors de l'essayage.*

### Texture
Image appliquée sur la surface d'un mesh pour lui donner son aspect (couleur, motif,
matière).
> *Exemple : la texture d'un jean reproduit le tissu denim sur le mesh du pantalon.*

---

## Remarques pédagogiques

- Le **métier** décrit *quoi* modéliser (dressing, tenue, avatar…).
- Le **technique** décrit *comment* le construire (API REST, MySQL, TypeScript…).
- La **3D** décrit l'*évolution* vers l'essayage virtuel (mesh, GLB, morph targets…).

Le passage du MCD au MPD (via le MLD) aboutit au fichier `database/schema.sql`, qui est la
traduction concrète du modèle de données en instructions SQL.
