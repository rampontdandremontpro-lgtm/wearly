# TypeScript dans Wearly — Documentation pédagogique

Ce document explique les notions TypeScript structurant les **contrats de données** de
Wearly : interfaces/types, utilitaires `Omit`/`Partial`/`Pick`, DTOs, Inputs, Presenters,
Entities, Mappers, Validators et le module partagé.

---

## 1. Interfaces et types

En TypeScript, une **interface** (ou un **type**) décrit la *forme* d'une donnée : les
propriétés attendues et leur type. C'est un contrat de **compilation** : il aide le
développeur, mais il **n'existe plus à l'exécution** (il est effacé).

```ts
export interface ColorDto {
  id: number
  name: string
  hexCode: string
}
```

- `interface` : déclaration de la forme d'un objet (extensible, peut être étendue).
- `type` : alias de type, plus flexible (unions, intersections, types utilitaires).

Wearly utilise surtout `interface` pour les DTOs et `type` pour les types dérivés
(`Omit`, `Partial`, `Pick`).

---

## 2. Omit

`Omit<T, K>` crée un nouveau type à partir de `T` **en retirant** les propriétés `K`.

```ts
export type PutMeasurementsInput = Omit<BodyMeasurementDto, 'id' | 'avatarId'>
// = { heightCm, weightKg, chestCm, waistCm, hipCm } — sans id ni avatarId
```

> Dans Wearly : `CreateClothingInput`, `CreateOutfitInput`, `CreateAvatarInput` et
> `PutMeasurementsInput` retirent `id`, `userId` (et parfois `createdAt`) car ces champs
> sont **contrôlés par le serveur** : le client ne doit jamais les fournir.

---

## 3. Partial

`Partial<T>` rend **toutes** les propriétés de `T` facultatives. Idéal pour une
modification partielle (PATCH).

```ts
export type UpdateClothingInput = Partial<CreateClothingInput>
```

> Chaque champ de `UpdateClothingInput` devient optionnel : on peut envoyer uniquement
> `{ name: "Nouveau nom" }` ou `{ colorIds: [3] }`.

---

## 4. Pick

`Pick<T, K>` crée un type ne conservant **que** les propriétés `K`. Idéal pour les
filtres et les aperçus.

```ts
export type ClothingFilterInput = Partial<Pick<ClothingDto, 'categoryId'>>
// = { categoryId?: number }

export type ClothingPreviewPresenter = Pick<ClothingDto, 'id' | 'name' | 'imageUrl' | 'isFavorite'>
```

> `ClothingPreviewPresenter` ne contient **que** 4 champs, même si `ClothingDto` en a 8 :
> c'est un aperçu allégé.

---

## 5. Les DTOs (Data Transfer Objects)

Les **DTOs** sont les **contrats de données** partagés, indépendants de TypeORM. Ils
décrivent une entité du domaine telle qu'elle circule dans l'application, en **camelCase**.

Fichiers : `shared/dtos/*.dto.ts` (`UserDto`, `CategoryDto`, `ClothingDto`, `OutfitDto`,
`AvatarDto`, `BodyMeasurementDto`…).

```ts
export interface ClothingDto {
  id: number
  userId: number
  categoryId: number
  brandId: number | null
  name: string
  imageUrl: string
  size: string | null
  isFavorite: boolean
}
```

Règles : dates ISO en `string`, mensurations en `number | null`, aucune dépendance à
TypeORM.

---

## 6. Les Inputs

Les **Inputs** décrivent les **données entrantes** (corps des requêtes HTTP). Ils sont
dérivés des DTOs avec `Omit`/`Partial`/`Pick` (une seule source de vérité).

Fichiers : `shared/inputs/*.input.ts`.

```ts
export type CreateClothingInput = Omit<ClothingDto, 'id' | 'userId' | 'isFavorite' | 'brandId' | 'size'> & {
  brandId?: number | null
  size?: string | null
  isFavorite?: boolean
  colorIds: number[]
}
```

> `id` et `userId` sont retirés (contrôlés par le serveur) ; `colorIds` est propre à
> l'entrée (association aux couleurs). `PUT` (mensurations) exige tous les champs, alors
> que `PATCH` (`UpdateClothingInput`) les rend tous facultatifs.

---

## 7. Les Presenters

Les **Presenters** décrivent les **données sortantes** de l'API (réponses JSON). Ils
sélectionnent explicitement les champs exposés.

Fichiers : `shared/presenters/*.presenter.ts`.

```ts
export type ColorPresenter = Pick<ColorDto, 'id' | 'name' | 'hexCode'>

export type ClothingPresenter = ClothingDto & {
  colors: ColorPresenter[]
}
```

> `ClothingPresenter` conserve le format historique `ClothingWithColors` (un vêtement
> complet + le tableau `colors`). Les fonctions qui **produisent** ces présenters
> (depuis les entités) vivent dans le backend, dans `backend/src/mappers/`.

---

## 8. Les Entities

Les **Entities** sont les classes TypeORM qui mappent les **tables** de la base. Elles
vivent **uniquement** dans `backend/src/entities/` et ne sont **jamais** exposées dans
les réponses HTTP.

```ts
@Entity('clothes')
export class Clothing {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number

  @Column({ name: 'image_url', type: 'varchar', length: 2048 })
  imageUrl!: string
  // …
}
```

| | Entity | DTO |
|---|---|---|
| Rôle | Mapping BDD (tables/colonnes/relations) | Contrat de données applicatif |
| Décorateurs | Oui | Non |
| Emplacement | `backend/src/entities/` | `shared/dtos/` |
| Exposition HTTP | Jamais | Oui (via Presenters) |

---

## 9. Les Mappers

Les **Mappers** transforment une **entité** TypeORM en **Presenter** (ou en DTO). Ils
sélectionnent explicitement les propriétés, sans *spread* aveugle ni cast, et gèrent les
conversions (relations, dates, booléens, DECIMAL, nullables).

Fichiers : `backend/src/mappers/*.mapper.ts`.

```ts
export function toClothingPresenter(clothing: Clothing): ClothingPresenter {
  const colors = (clothing.clothingColors ?? [])
    .map((cc) => toColorPresenter(cc.color))
    .sort((a, b) => a.name.localeCompare(b.name))
  return {
    id: clothing.id,
    userId: clothing.userId,
    categoryId: clothing.categoryId,
    brandId: clothing.brandId,
    name: clothing.name,
    imageUrl: clothing.imageUrl,
    size: clothing.size,
    isFavorite: clothing.isFavorite,
    colors,
  }
}
```

Conversions gérées :

- **relations** : `clothingColors.color` → `colors: ColorPresenter[]` ;
- **dates** : `Date` → chaîne ISO (`createdAt.toISOString()`) ;
- **DECIMAL** : `string` SQL → `number` (`Number(value)`) ;
- **nullable** : `null` préservé.

---

## 10. Les Validators

Les **Validators** valident les données HTTP **à l'exécution**. TypeScript (`Omit`,
`Partial`, `Pick`) décrit la forme attendue à la compilation, mais **ne vérifie rien au
runtime** : un JSON réseau peut contenir n'importe quoi. Les validators traitent donc
toute entrée comme `unknown`.

Fichiers : `backend/src/validators/*.validator.ts` (+ `helpers.ts`).

```ts
export function parseCreateClothingInput(body: unknown): CreateClothingInput {
  if (!isRecord(body)) throw badRequest('Le corps de la requête doit être un objet JSON.')
  const name = requireNonEmptyString(body.name, 'name', MAX_NAME_LENGTH)
  const categoryId = parsePositiveInt(body.categoryId, 'categoryId')
  // …
}
```

Ils vérifient : types, champs autorisés, longueurs, identifiants, formats, valeurs
nullables, doublons.

> Depuis la mission 5 bis, la validation runtime s'appuie sur **class-validator** et
> **class-transformer** (`plainToInstance` + `validate`). Voir `docs/VALIDATION.md` pour
> le détail : les fonctions `parse*Input` construisent désormais une instance de classe
> décorée (`backend/src/inputs/*`) puis la valident via `validateInput`.

---

## 11. Le module partagé

`shared/` est un module **100 % types** partagé entre le frontend (ESM/Vite) et le
backend (CommonJS). Il n'importe **jamais** TypeORM, Express, mysql2, d'entité ni secret.

```
shared/
├── dtos/          # contrats de données
├── inputs/        # corps des requêtes
├── presenters/    # contrats de sortie
├── types/         # ApiError
└── index.ts       # barrel (export type *)
```

- Backend : `import type { … } from '../shared'`
- Frontend : `frontend/src/types.ts` → `export type * from '../../shared'`

---

## 12. Le cycle complet des données

```
  Formulaire React            API REST (Express)              TypeORM                  MariaDB
        │                            │                            │                       │
        │  JSON (unknown)            │                            │                       │
        ├───────────────────────────►│  Validators (unknown →      │                       │
        │                            │    CreateClothingInput)     │                       │
        │                            │  Services (règles métier)   │                       │
        │                            │  Repositories               │                       │
        │                            │       └─────────────────────►│  Entities             │
        │                            │                            │   (INSERT clothes…)    │
        │                            │                            │       └───────────────►│  tables
        │                            │                            │                        │
        │                            │  ◄── Mappers ───────────────│  ◄── Entities (rows) ──┤
        │                            │  (toClothingPresenter)      │                        │
        │  ◄── JSON (Presenter) ─────┤                            │                        │
        │  (ClothingPresenter)       │                            │                       │
```

1. Le frontend envoie un JSON (traité comme `unknown`).
2. Le backend **valide** (`validators`) et produit un **Input** typé.
3. Le **service** applique les règles métier, le **repository** écrit via TypeORM.
4. TypeORM mappe les objets en SQL vers MariaDB.
5. À la lecture, TypeORM hydrate des **Entities** ; les **mappers** les convertissent en
   **Presenters** (contrats partagés).
6. Le frontend reçoit un JSON conforme au **Presenter**.

Les DTOs/Inputs/Presenters sont la **frontière** entre les deux mondes ; les Entities
restent une affaire interne du backend.
