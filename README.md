# Wearly — Dressing virtuel

Application web de **dressing virtuel personnel** : personnaliser un avatar 3D selon ses
mensurations, essayer virtuellement des vêtements et bénéficier de recommandations
intelligentes.

Projet de cours **TypeScript** sur deux jours. La V1 se concentre sur la gestion du
dressing (vêtements, tenues, catégories, marques, couleurs) avec persistance **MySQL**.

> **État actuel** : l'API backend **et** le frontend sont fonctionnels pour l'**accueil**
> (dashboard dynamique), le **dressing** (vêtements, catégories, marques, couleurs), le
> **lookbook** (tenues) et l'**avatar** (mannequin 3D procédural Three.js + mensurations,
> avec repli Canvas 2D), avec TypeORM + MariaDB. Les évolutions restantes : cabine
> d'essayage et habillage 3D. Voir `docs/API.md`, `docs/FRONTEND.md` et `docs/AVATAR_3D.md`.

---

## Stack technique

| Couche | Technologies |
|--------|--------------|
| Frontend | React, TypeScript, Vite, Tailwind CSS, React Router |
| Backend | Node.js, Express, TypeScript, **TypeORM**, mysql2 (pilote), dotenv, cors |
| Base de données | MySQL (via XAMPP/MariaDB local) — **pas de SQLite, pas de Prisma** |
| Gestionnaire de paquets | npm |
| Versionnement | Git / GitHub |

> L'évolution 3D (Three.js, React Three Fiber, Drei, Blender, modèles GLB) **n'est pas
> installée pour l'instant**.

---

## Structure du projet

```text
wearly/
├── frontend/            # Application React (Vite + TypeScript + Tailwind + Router)
│   ├── public/images/   # Images (à venir)
│   └── src/
│       ├── main.tsx     # Point d'entrée React (BrowserRouter)
│       ├── App.tsx      # Routes de l'application
│       ├── api/         # Client HTTP + appels API (clothes, références)
│       ├── components/  # layout / ui / dressing
│       ├── pages/       # Pages (accueil, dressing, formulaire, bientôt, 404)
│       ├── hooks/       # useReferences, useClothes
│       ├── types.ts     # Ré-export des types partagés
│       └── index.css    # Design system Tailwind
├── backend/             # API Express (TypeScript, mode strict, CommonJS)
│   └── src/
│       ├── index.ts     # Démarrage du serveur + init DataSource
│       ├── app.ts       # Application Express (CORS, JSON, routes, erreurs)
│       ├── config/      # env.ts (validation), data-source.ts (TypeORM), constants.ts
│       ├── entities/    # 10 entités TypeORM (mapping des tables)
│       ├── routes/      # Endpoints HTTP
│       ├── controllers/ # Parsing requête / réponse HTTP
│       ├── services/    # Règles métier + orchestration
│       ├── repositories/# Accès données via TypeORM (Repository/QueryBuilder)
│       ├── mappers/     # Entités TypeORM → Presenters/DTOs
│       ├── validators/  # Validation à l'exécution des entrées (unknown)
│       └── middlewares/ # Gestion d'erreurs, 404, asyncHandler
├── database/
│   ├── schema.sql       # Schéma MySQL (10 tables) — collation adaptée à MariaDB
│   └── seed.sql         # Données de démonstration
├── shared/              # Module partagé (100 % types, frontend + backend)
│   ├── dtos/            # Contrats de données (ClothingDto, OutfitDto…)
│   ├── inputs/          # Corps des requêtes (Omit / Partial / Pick)
│   ├── presenters/      # Contrats de sortie de l'API
│   ├── types/           # Types communs (ApiError)
│   └── index.ts         # Point d'entrée (barrel)
├── docs/
│   ├── GLOSSAIRE.md
│   ├── USER_STORIES.md
│   ├── API.md           # Documentation des routes de l'API
│   ├── TYPEORM.md       # Présentation pédagogique de TypeORM
│   └── TYPESCRIPT.md    # Présentation pédagogique de TypeScript
├── .gitignore
└── README.md
```

---

## Prérequis

Vérifier les versions :

```bash
node --version   # v24.x (recommandé)
npm --version    # v11.x
git --version
mysql --version  # ou l'exécutable du serveur local (XAMPP/MariaDB)
```

---

## Installation

### 1. Cloner et installer les dépendances

```bash
git clone https://github.com/rampontdandremontpro-lgtm/wearly.git
cd wearly

# Frontend
cd frontend
npm install

# Backend
cd ../backend
npm install
```

### 2. Configurer les variables d'environnement

Chaque dossier possède un fichier `.env.example` à copier vers `.env` :

```bash
# Backend (identifiants MySQL, port, CORS)
cp backend/.env.example backend/.env

# Frontend (URL de l'API)
cp frontend/.env.example frontend/.env
```

> ⚠️ Le fichier `.env` contient des secrets (identifiants MySQL) : il est **exclu de Git**
> via `.gitignore`. Ne jamais le versionner.

### 3. Démarrer MySQL et initialiser la base de données

Démarrer **MySQL** (et **Apache** pour phpMyAdmin) via le **panneau de contrôle XAMPP** ou
les scripts `mysql_start.bat` / `apache_start.bat` (dans `C:\xampp`).

La base `wearly` s'initialise à partir des scripts fournis (voir « Base de données ») :

```bash
# À exécuter une seule fois, depuis la racine du projet :
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

> Sur la machine de cours, la base a déjà été initialisée (10 tables + données de
> démonstration).

---

## Lancer le projet (développement)

Ouvrir deux terminaux :

```bash
# Terminal 1 — Backend (http://localhost:3000)
cd backend
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd frontend
npm run dev
```

Vérifier la connexion API/MySQL :

```bash
curl http://localhost:3000/api/health
# → {"status":"ok","message":"API et base de données opérationnelles"}
```

---

## Scripts disponibles

### Backend

| Commande | Description |
|----------|-------------|
| `npm run dev` | Mode développement : compilation `tsc --watch` + exécution `node --watch` |
| `npm run build` | Compile TypeScript vers `dist/` (après nettoyage) |
| `npm start` | Lance la version compilée (`node dist/backend/src/index.js`) |
| `npm run typecheck` | Vérifie les types sans émettre de fichiers (`tsc --noEmit`) |

Scripts de **vérification** (après `npm run build`) :

```bash
node scripts/check-readonly.cjs   # lecture seule : mappers, DECIMAL finis, dates ISO
node scripts/check-rollback.cjs   # écriture (wearly_test uniquement) : annulation de transaction
```

### Frontend

| Commande | Description |
|----------|-------------|
| `npm run dev` | Lance le serveur de développement Vite |
| `npm run build` | Compile et construit pour la production (`tsc -b && vite build`) |
| `npm run preview` | Prévisualise la version de production |
| `npm run lint` | Analyse le code (oxlint) |

---

## Ports

| Service | Port |
|---------|------|
| Frontend (Vite) | 5173 |
| Backend (Express) | 3000 |
| MySQL | 3306 (sauf configuration locale différente) |
| Apache / phpMyAdmin | 80 → `http://localhost/phpmyadmin/` |

---

## XAMPP et phpMyAdmin

Le serveur de base de données utilisé est **MariaDB 10.4.32**, fourni avec **XAMPP**
(utilisé comme MySQL). **phpMyAdmin** est l'interface web d'administration de la base.

**Démarrer / arrêter** (au choix) :

1. **Panneau de contrôle XAMPP** (`xampp-control.exe`) : boutons **Start/Stop** pour
   **Apache** et **MySQL**.
2. **Scripts** : `mysql_start.bat` / `mysql_stop.bat` et `apache_start.bat` /
   `apache_stop.bat` (dans `C:\xampp`).

**Consulter la base `wearly` depuis phpMyAdmin** :

1. Démarrer Apache et MySQL.
2. Ouvrir `http://localhost/phpmyadmin/` dans le navigateur.
3. La connexion se fait automatiquement avec le compte `root` (mot de passe vide, défaut
   XAMPP).
4. Dans le panneau latéral gauche, cliquer sur la base **`wearly`** pour afficher ses
   **10 tables** (`users`, `categories`, `brands`, `colors`, `clothes`,
   `clothing_colors`, `outfits`, `outfit_clothes`, `avatars`, `body_measurements`).
5. Cliquer sur une table pour voir ses données (onglet **Parcourir**), sa structure (onglet
   **Structure**, avec clés primaires/étrangères et index) ou exécuter du SQL (onglet
   **SQL**).

> ⚠️ Les fonctionnalités avancées de phpMyAdmin (relations, concepteur, favoris,
> historique) utilisent un compte de contrôle `pma` qui a été perdu lors de la réparation
> de la table des utilisateurs (voir bilan de mission). La navigation et les requêtes SQL
> restent pleinement fonctionnelles via `root`.

---

## Base de données

### Modèle

La base `wearly` contient **10 tables** :

`users`, `categories`, `brands`, `colors`, `clothes`, `clothing_colors`, `outfits`,
`outfit_clothes`, `avatars`, `body_measurements`.

- `clothing_colors` et `outfit_clothes` sont des **tables de jointure** (relations
  plusieurs-à-plusieurs).
- Les scripts `database/schema.sql` (structure) et `database/seed.sql` (données de
  démonstration) sont fournis et **ne doivent pas être modifiés silencieusement**.

### Compte de démonstration

Pas d'authentification pendant le cours : l'API utilise un compte de démonstration
prédéfini (`demo`, `demo@example.com`) créé par `seed.sql`.

### Adaptation de la collation (validée)

Le schéma ciblait initialement MySQL 8.0.16+ avec la collation `utf8mb4_0900_ai_ci`.
Comme le serveur local est **MariaDB 10.4.32**, la collation a été adaptée à
**`utf8mb4_unicode_ci`** (équivalent compatible) dans `database/schema.sql`, après
validation. C'est la **seule** modification apportée au schéma : les 10 tables, leurs
colonnes, clés et relations sont inchangées.

### Compte applicatif (droits limités)

L'API **ne se connecte pas avec `root`**. Un compte dédié `wearly_app` a été créé avec des
droits limités à la base `wearly` :

```sql
GRANT SELECT, INSERT, UPDATE, DELETE ON wearly.* TO 'wearly_app'@'localhost';
```

Ses identifiants sont dans `backend/.env` (non versionné). Le modèle
`backend/.env.example` documente les variables attendues.

---

## Documentation

- **`docs/GLOSSAIRE.md`** — vocabulaire métier, technique et 3D du projet.
- **`docs/USER_STORIES.md`** — user stories organisées par epic, avec priorités MoSCoW,
  critères d'acceptation et version cible.
- **`docs/API.md`** — documentation technique des routes implémentées (santé,
  référentiels, CRUD des vêtements), format d'erreur et architecture backend.
- **`docs/TYPEORM.md`** — présentation pédagogique de TypeORM (ORM, entités,
  décorateurs, relations, Repository, transactions, verrouillage, migrations…).
- **`docs/TYPESCRIPT.md`** — présentation pédagogique de TypeScript (Omit/Partial/Pick,
  DTOs, Inputs, Presenters, Entities, Mappers, Validators, module partagé…).
- **`docs/FRONTEND.md`** — architecture du frontend React (composants, pages, hooks,
  React Router, design system, client API, formulaires, module partagé).
- **`docs/AUDIT.md`** — audit pédagogique : preuves TypeScript dans le code et
  audit Clean Architecture (écarts + plan de correction).
- **`docs/TESTS_MANUELS.md`** — procédure de test dans le navigateur (wearly_test).
- **`docs/VALIDATION.md`** — class-validator et class-transformer (inputs, plainToInstance,
  validate, presenters, validation statique vs runtime).
- **`docs/BAREME_AUDIT.md`** — audit du barème TypeScript /20 (preuves par critère).

---

## Parcours de démonstration rapide (soutenance)

1. **Accueil** (`/`) → statistiques réelles, dernières pièces et tenues.
2. **Mon dressing** (`/dressing`) → rechercher/filtrer, marquer un favori,
   « Ajouter une pièce ».
3. **Favoris** (`/dressing/favoris`) → liste filtrée.
4. **Mes tenues** (`/tenues`) → « Créer une tenue », composer, enregistrer, consulter.
5. **Mon avatar** (`/avatar`) → silhouette femme/homme, morphologie, mensurations,
   couleur de peau, rotation/zoom ; bascule « Aperçu paramétrique » (repli Canvas 2D).

---

## Règles de travail

- Ne jamais exposer les identifiants MySQL ni versionner les secrets.
- Ne supprimer aucune base de données existante.
- Ne pas pousser sur GitHub sans accord explicite.
- Signaler toute incohérence avant de modifier la conception.
