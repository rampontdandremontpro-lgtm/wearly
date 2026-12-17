# Audit pédagogique Wearly — TypeScript & Clean Architecture

Ce document réunit les **preuves** des critères de notation du professeur : exemples
réels de TypeScript dans le code, et audit de l'architecture par rapport à la
**Clean Architecture**, avec les écarts identifiés et un plan de correction progressive.

---

## Partie 1 — Preuves TypeScript dans le code

Chaque notion est illustrée par un **emplacement réel** (fichier + extrait), pas par un
exemple inventé.

### 1.1 Types primitifs, structurés et littéraux

- **Primitifs** : `string`, `number`, `boolean` partout (ex. `backend/src/mappers/color.mapper.ts` → `id: number`, `hexCode: string`).
- **Structurés (objets)** : les DTOs `shared/dtos/clothing.dto.ts` (`ClothingDto` avec `brandId: number | null`…).
- **Littéraux** : unions de chaînes littérales :
  - `shared/dtos/avatar.dto.ts` : `export type AvatarBaseModel = 'female' | 'male'`, `Morphology = 'A' | 'V' | 'H' | 'X' | 'O'`.
  - `backend/src/repositories/clothes.repository.ts` : `reason: 'not_found' | 'would_empty_outfit'`.

### 1.2 Interfaces, types, unions et intersections

- **Interfaces** : `shared/dtos/*.dto.ts` (`interface ClothingDto { … }`).
- **Types (alias)** : `shared/presenters/color.presenter.ts` (`export type ColorPresenter = Pick<ColorDto, …>`).
- **Unions discriminées** (vrais résultats métier) :
  ```ts
  // backend/src/repositories/outfits.repository.ts
  export type UpdateOutfitResult =
    | { ok: true }
    | { ok: false; reason: 'not_found' }
    | { ok: false; reason: 'invalid_clothings'; missing: number[] }
  ```
- **Intersections** :
  ```ts
  // shared/presenters/clothing.presenter.ts
  export type ClothingPresenter = ClothingDto & { colors: ColorPresenter[] }
  ```

### 1.3 `unknown`, narrowing et type guards

- **`unknown` en entrée** : toutes les données HTTP sont traitées comme `unknown`
  (`backend/src/validators/helpers.ts`, `parseCreateClothingInput(body: unknown)`).
- **Type guard** :
  ```ts
  // backend/src/validators/helpers.ts
  export function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
  }
  ```
- **Narrowing** par `typeof` (`helpers.ts`) et par `instanceof`
  (`backend/src/middlewares/errorHandler.ts` : `if (err instanceof AppError)`).

### 1.4 `never`

```ts
// backend/src/services/outfits.service.ts
function invalidClothingsError(missing: number[]): never {
  throw unprocessable('Vêtement(s) inexistant(s)…', { clothingIds: `… ${missing.join(', ')}` })
}
```
`never` indique qu'une fonction ne retourne jamais (elle lève toujours) et permet à
TypeScript de **narrowing** proprement le résultat (`if (!result.ok) { … invalidClothingsError(…) }`).

### 1.5 Génériques

- **Client HTTP générique** :
  ```ts
  // frontend/src/api/client.ts
  async function request<T>(method: string, path: string, body?: unknown): Promise<T> { … }
  export const client = {
    get: <T>(path: string) => request<T>('GET', path),
    post: <T>(path: string, body: unknown) => request<T>('POST', path, body),
    // …
  }
  ```
  L'appelant fixe le type de retour : `client.get<ClothingPresenter[]>('/api/clothes')`.
- **QueryBuilder générique** : `.getRawMany<{ outfitId: number }>()`
  (`backend/src/repositories/clothes.repository.ts`).

### 1.6 `Omit`, `Partial`, `Pick`

```ts
// shared/inputs/clothing.input.ts
export type CreateClothingInput = Omit<ClothingDto, 'id' | 'userId' | 'isFavorite' | 'brandId' | 'size'> & {
  brandId?: number | null
  size?: string | null
  isFavorite?: boolean
  colorIds: number[]
}
export type UpdateClothingInput = Partial<CreateClothingInput>
export type ClothingFilterInput = Partial<Pick<ClothingDto, 'categoryId'>>

// shared/presenters/clothing.presenter.ts
export type ClothingPreviewPresenter = Pick<ClothingDto, 'id' | 'name' | 'imageUrl' | 'isFavorite'>
```

> Tous ces utilitaires sont **utilisés concrètement** par le backend (validators/services)
> et le frontend (formulaires, client API). Aucun n'est « décoratif ».

### 1.7 Conclusion Partie 1

Tous les concepts demandés sont présents **et effectivement utilisés**. Aucun exemple
générique supplémentaire n'est nécessaire : le générique `request<T>` du client HTTP est
déjà l'exemple canonique.

---

## Partie 2 — Audit Clean Architecture

### 2.1 Correspondance avec nos couches

| Couche Clean Architecture | Implémentation Wearly |
|---|---|
| **Entities** (règles métier d'entreprise) | `backend/src/entities/*` (entités TypeORM) + `shared/dtos/*` |
| **Use Cases** (règles métier applicatives) | `backend/src/services/*` (`clothes.service`, `outfits.service`) |
| **Interface Adapters** (présentation, gateways) | `backend/src/controllers/*`, `mappers/*`, `validators/*` |
| **Frameworks & Drivers** (infrastructure) | `backend/src/repositories/*` (TypeORM), `config/data-source.ts`, Express, MariaDB |

### 2.2 Règle de dépendance

La règle de la Clean Architecture : **les couches internes ne dépendent pas des couches
externes** (les dépendances pointent vers l'intérieur). Concrètement : les Use Cases ne
doivent pas dépendre de l'infrastructure (TypeORM, HTTP).

### 2.3 Écarts identifiés (précis)

**Écart 1 — Les services importent des erreurs HTTP.**
`services/clothes.service.ts` et `services/outfits.service.ts` importent
`notFound`, `conflict`, `unprocessable` depuis `middlewares/AppError.ts` (statuts
400/404/409/422). Les Use Cases sont donc couplés au vocabulaire HTTP.

**Écart 2 — Les repositories renvoient des Presenters.**
`repositories/*` renvoient directement `CategoryPresenter[]`, `ClothingPresenter[]`,
`OutfitPresenter[]` (contrats de **sortie** partagés), en appelant eux-mêmes les mappers.
Un repository (infrastructure) connaît donc les contrats de présentation.

**Écart 3 — Pas d'interfaces (ports) de repositories.**
Les services importent les modules concrets `categories.repository`, `clothes.repository`,
etc. Il n'y a pas de port (interface) permettant d'inverser la dépendance et de faciliter
les tests unitaires (mock).

**Écart 4 — Entités TypeORM = modèle de domaine.**
Les entités `backend/src/entities/*` portent les décorateurs `@Entity`/`@Column` : le
modèle de domaine et le mapping de persistance sont **fusionnés**. C'est un compromis
connu et assumé de TypeORM (acceptable en V1, à documenter).

> ✔️ Points positifs : le flux est déjà **unidirectionnel** (`routes → controllers →
> services → repositories → DB`), les entités ne sont **jamais** exposées en HTTP, les
> validators traitent l'entrée comme `unknown`, et les réponses sont des **Presenters**
> construits par des mappers explicites.

### 2.4 Plan de correction progressive (non appliqué, à valider)

1. **Erreurs applicatives (domaine) au lieu d'erreurs HTTP** : introduire une
   `DomainError` (ou `UseCaseError`) avec un `kind` métier (`NOT_FOUND`, `CONFLICT`,
   `VALIDATION`) ; les services lèvent ces erreurs ; **seul** `middlewares/errorHandler.ts`
   traduit `kind → statut HTTP`. Impact : services + errorHandler, faible.
2. **Repositories → entités (ou DTO), services → Presenters** : les repositories renvoient
   les entités chargées ; le **service** applique `toClothingPresenter`/`toOutfitPresenter`.
   Impact : déplacer 2–3 lignes par fonction, faible.
3. **Ports de repositories** : définir des interfaces (ex. `ClothingRepository`) dans une
   couche application/domaine, et faire implémenter ces interfaces par les repositories
   TypeORM. Impact : modéré (nouvelles interfaces + adaptation des imports des services).
4. **Séparer domaine et persistance** (optionnel, long terme) : modèle de domaine pur +
   mappers de persistance TypeORM. Impact : fort, non prioritaire pour la V1.

> Ces corrections sont **documentées mais non appliquées** dans cette mission, sauf
> validation explicite. Elles ne cassent ni le schéma SQL ni les contrats REST.

---

## Partie 3 — Barème (synthèse)

| Critère | Statut |
|---|---|
| Types primitifs / structurés / littéraux | ✅ présents et utilisés |
| Interfaces / types / unions / intersections | ✅ |
| `unknown` + narrowing + type guards | ✅ (validators) |
| `never` | ✅ (services) |
| Génériques | ✅ (`request<T>`) |
| `Omit` / `Partial` / `Pick` | ✅ (shared) |
| class-validator (validation runtime) | ✅ (`backend/src/inputs/*`, `validateInput`) |
| class-transformer (plainToInstance, @Expose, @Type) | ✅ (`backend/src/presenters/*`, mappers) |
| TSDoc `@param` / `@returns` / `@throws` / `@remarks` / `@example` | ✅ sur les fonctions publiques clés |
| Clean Architecture (dépendances) | ⚠️ 4 écarts documentés + plan de correction |
