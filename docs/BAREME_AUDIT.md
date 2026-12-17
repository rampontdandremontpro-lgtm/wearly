# Audit du barème TypeScript — Wearly (/20)

Document de preuve pour la soutenance. Pour chaque critère du barème, ce fichier
donne le **statut**, les **fichiers exacts**, des **extraits de code** et une
**explication pédagogique**.

> État : V1 livrable — API REST complète (dressing, tenues, avatar + mensurations),
> frontend React (accueil, dressing, lookbook, avatar 3D procédural + repli Canvas 2D),
> persistance MariaDB via TypeORM. Aucun `any` dans le code livré.

---

## Tableau de synthèse

| # | Critère | Pts | Statut |
|---|---------|-----|--------|
| 1 | Respect des consignes | 4 | Démontré |
| 2 | Typage des données | 2 | Démontré |
| 3 | Types et interfaces | 3 | Démontré |
| 4 | Sécurité du typage | 2 | Démontré |
| 5 | Génériques | 2 | Démontré |
| 6 | Types utilitaires | 2 | Démontré |
| 7 | Qualité du code | 3 | Démontré |
| 8 | Documentation | 2 | Démontré |

---

## 1. Respect des consignes — 4 pts — **Démontré**

| Élément | Preuve |
|---------|--------|
| Stack imposée | `frontend/package.json` : React 19 + TypeScript 5.9 + Vite + Tailwind 4 + React Router ; `backend/package.json` : Express 4 + TypeORM + mysql2 + class-validator/class-transformer. |
| MariaDB / XAMPP | `backend/src/config/data-source.ts` (`type: 'mariadb'`, `synchronize: false`) ; schéma `database/schema.sql`. |
| Module Shared (types uniquement) | `shared/README.md` — aucun import TypeORM/Express dans `shared/`. |
| Pas de secrets | `backend/.env.example` contient uniquement des placeholders (`DB_PASSWORD=votre_mot_de_passe`) ; `.gitignore` exclut `.env`, `node_modules/`, `dist/`, `figma-reference/`, `frontend/models-raw/`. |
| Base de démo intacte | `wearly` : 10 tables, compte démo `id = 1` fixé (`backend/src/config/constants.ts`). |

**Risque** : faible. **Correction** : aucune.

---

## 2. Typage des données — 2 pts — **Démontré**

- **primitifs** : `id: number`, `name: string`, `isFavorite: boolean` — `shared/dtos/clothing.dto.ts`.
- **tableaux/objets typés** : `colors: ColorPresenter[]` — `shared/presenters/clothing.presenter.ts`.
- **types littéraux** : `export type AvatarBaseModel = 'female' | 'male'` — `shared/dtos/avatar.dto.ts:2`.
- **unions littérales** : `export type Morphology = 'A' | 'V' | 'H' | 'X' | 'O'` — `shared/dtos/avatar.dto.ts:5`.
- **nullables** : `morphology: Morphology | null`, `skinColor: string | null` — `shared/dtos/avatar.dto.ts:12-13` ; `heightCm: number | null` — `shared/dtos/body-measurement.dto.ts:8`.

**Risque** : nul.

---

## 3. Types et interfaces — 3 pts — **Démontré**

- **interface** : `export interface ClothingDto { … }` — `shared/dtos/clothing.dto.ts:5` ;
  `export interface ApiError { error: { code: string; message: string; details?: … } }` — `shared/types/index.ts:2`.
- **type** (alias) : `export type AvatarBaseModel = …`, `export type Morphology = …` — `shared/dtos/avatar.dto.ts`.
- **unions** : `Morphology | null`, `'female' | 'male'`.
- **intersections** (exemples réels) :
  ```ts
  // shared/presenters/clothing.presenter.ts:8
  export type ClothingPresenter = ClothingDto & { colors: ColorPresenter[] }
  // shared/presenters/outfit.presenter.ts:5
  export type OutfitPresenter = OutfitDto & { clothes: ClothingPresenter[] }
  // shared/inputs/avatar.input.ts:8
  export type CreateAvatarInput = Omit<AvatarDto, 'id' | 'userId' | 'createdAt' | 'morphology' | 'skinColor'> & {
    morphology?: AvatarDto['morphology']
    skinColor?: string | null
  }
  ```
  L'intersection `&` combine un DTO de base avec des champs de sortie enrichis
  (couleurs/vêtements) ou des champs d'entrée optionnels.

**Risque** : nul (l'intersection existe réellement dans le code, pas seulement en cours).

---

## 4. Sécurité du typage — 2 pts — **Démontré**

- **`unknown` aux frontières API** : `export async function create(body: unknown)` — `backend/src/services/*.service.ts` ; le corps HTTP n'est jamais supposé typé.
- **garde de type personnalisée** (`value is Type`) :
  ```ts
  // backend/src/validators/helpers.ts:24
  export function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
  }
  ```
- **narrowing** : `typeof value === 'string'` (`trimString`), `e instanceof Error` / `instanceof AppError` / `instanceof ApiRequestError`, `field in body` (`body-measurement.validator.ts`).
- **validation runtime** : `class-validator` + `class-transformer` (`plainToInstance` + `validate`) — `backend/src/validators/helpers.ts:96` (`validateInput<T extends object>`).
- **aucun `any`** : recherche `: any` / `as any` / `<any>` sur `backend/src`, `frontend/src`, `shared` → **0 occurrence**.

**Risque** : nul. `class-validator` est complété par `isRecord` + `unknown` + narrowing
(pas uniquement la librairie).

---

## 5. Génériques — 2 pts — **Démontré**

- **Client HTTP générique** :
  ```ts
  // frontend/src/api/client.ts:31
  async function request<T>(method: string, path: string, body?: unknown): Promise<T>
  // usage : client.get<OutfitPresenter[]>('/api/outfits')
  ```
  Le type de retour est **inféré** à l'appel (`get<OutfitPresenter[]>` → `Promise<OutfitPresenter[]>`).
- **Validation générique contrainte** :
  ```ts
  // backend/src/validators/helpers.ts:96
  export async function validateInput<T extends object>(instance: T): Promise<T>
  ```
  La contrainte `T extends object` garantit que l'on ne valide que des objets.
- **Composant générique** (React) : `function StatCard<T extends …>` non nécessaire — les
  génériques ci-dessus suffisent et sont réellement utilisés.

**Risque** : nul.

---

## 6. Types utilitaires — 2 pts — **Démontré**

- **`Partial`** : `export type UpdateClothingInput = Partial<CreateClothingInput>` — `shared/inputs/clothing.input.ts:18` ; `UpdateAvatarInput = Partial<CreateAvatarInput>`.
- **`Pick`** : `export type ClothingPreviewPresenter = Pick<ClothingDto, 'id' | 'name' | 'imageUrl' | 'isFavorite'>` — `shared/presenters/clothing.presenter.ts:13` ; `BrandPresenter = Pick<BrandDto, 'id' | 'name'>`.
- **`Omit`** : `export type CreateAvatarInput = Omit<AvatarDto, 'id' | 'userId' | 'createdAt' | …> & { … }` — `shared/inputs/avatar.input.ts:8` ; `PutMeasurementsInput = Omit<BodyMeasurementDto, 'id' | 'avatarId'>`.
- **autres** : `Record<string, unknown>` (garde `isRecord`), `Record<AvatarBaseModel, MannequinModelConfig>` (ancienne version), `ComponentRef` (React 19).

**Risque** : nul. Chaque utilitaire a une utilité réelle (champs serveur retirés de la
saisie, contrats de sortie allégés, modification partielle).

---

## 7. Qualité du code — 3 pts — **Démontré**

- **Noms cohérents** : `list/getById/create/update/remove` partout ; camelCase (JSON) vs snake_case (SQL).
- **Organisation** : `routes → controllers → services → repositories` (backend) ; `api / hooks / components / pages` (frontend) ; `shared/{dtos, inputs, presenters, types}`.
- **Séparation des responsabilités** : les repositories ne renvoient jamais d'entité TypeORM (mappers → Presenters) ; les services gèrent les erreurs `AppError` ; les contrôleurs ne font que parser/renvoyer.
- **Réutilisation des contrats Shared** : le frontend ré-exporte `shared/` via `frontend/src/types.ts` (`export type * from '../../shared'`).
- **Erreurs explicites** : format `{ error: { code, message, details? } }` (`middlewares/errorHandler.ts`), statuts 400/404/409/422/500/503.
- **Pas de code mort** : `tsc --noEmit` (noUnusedLocals) = 0 ; `oxlint` = 0.
- **Transactions + verrous** : `repositories/locking.ts` (`lockOwner`), `dataSource.transaction`.
- **Pas de secrets** : aucun `.env` versionné (vérifié via `git ls-files`).

**Risque** : faible (aucune réarchitecture lancée).

---

## 8. Documentation — 2 pts — **Démontré**

- **TSDoc** : **36 `@param`** et **31 `@returns`** (`backend/src/services/*`, `mappers/*`, `repositories/*`).
- **README** : installation, variables d'environnement, démarrage, création de la base.
- **Docs** : `docs/API.md`, `docs/FRONTEND.md`, `docs/TYPEORM.md`, `docs/VALIDATION.md`,
  `docs/AVATAR_3D.md`, `docs/TESTS_MANUELS.md`, `docs/USER_STORIES.md`, `docs/GLOSSAIRE.md`.
- **Base MariaDB** : `database/schema.sql` + `database/seed.sql` (création + données de démo).
- **Commandes** :
  - Backend : `npm run dev` / `npm run build` / `npm start` / `npm run typecheck`.
  - Frontend : `npm run dev` / `npm run build` / `npm run lint`.
  - Tests : `node backend/scripts/check-avatar.cjs` (API, `wearly_test`),
    `node frontend/scripts/check-avatar-geometry.mjs` (géométrie).

**Risque** : nul.

---

## Fonctionnalités démontrées (parcours de démonstration)

1. **Accueil** (`/`) : dashboard dynamique (stats réelles, dernières pièces/tenues).
2. **Dressing** (`/dressing`) : liste, recherche, filtres, favoris, CRUD vêtements.
3. **Tenues** (`/tenues`) : lookbook, composition, CRUD tenues.
4. **Avatar** (`/avatar`) : mannequin 3D procédural (silhouette, morphologie, mensurations,
   couleur de peau, rotation/zoom) + repli Canvas 2D + sauvegarde/restauration.

## Limitations reconnues honnêtement

- Le mannequin 3D est **procédural et indicatif** (pas de simulation anatomique) ;
  les membres restent des tubes joints au tronc (continuité parfaite reportée).
- L'habillage 3D n'est pas développé (repères anatomiques prêts).
- Aucun test navigateur automatisé (pas de navigateur en environnement de dev) : les
  parcours ont été validés manuellement par l'utilisateur.

## Vérifications techniques exécutées

- Frontend `npm run build` = 0, `npm run lint` = 0.
- Backend `npm run typecheck` = 0, `npm run build` = 0.
- `check-avatar.cjs` (API avatar, base `wearly_test` vérifiée) : **52/52**.
- `check-avatar-geometry.mjs` (géométrie, dimensions, normales, repères) : **21/21**.
- HTTP (lecture seule) : `health`, `categories`, `brands`, `colors`, `clothes`, `outfits`,
  `avatar` → **200** sur le backend de production.
