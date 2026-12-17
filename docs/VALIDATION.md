# Validation et transformation des données — class-validator / class-transformer

Cette documentation explique comment Wearly valide les **entrées** HTTP et transforme les
**sorties** en Presenters, à l'aide de **class-validator** et **class-transformer**.

---

## 1. Pourquoi deux bibliothèques ?

- **class-validator** : valide les données **à l'exécution** à l'aide de **décorateurs**
  (`@IsString`, `@IsInt`, `@Min`, `@MaxLength`, `@ArrayUnique`…).
- **class-transformer** : transforme des **objets simples** (JSON) en **instances de
  classes** (`plainToInstance`), applique `@Transform` (troncature…) et `@Type` (conversion
  des tableaux imbriqués).

Toutes deux s'appuient sur `reflect-metadata` et les décorateurs TypeScript, déjà
configurés pour TypeORM.

---

## 2. Validation statique vs validation runtime

- **TypeScript** (`Omit`, `Partial`, `Pick`, interfaces) décrit la forme des données **à
  la compilation**. C'est un contrat pour le développeur : il n'existe **plus à
  l'exécution**.
- **class-validator** vérifie la forme **au moment de l'exécution**, quand les données
  arrivent du réseau sous forme JSON non typé (`unknown`).

```ts
// Le corps HTTP est unknown : rien ne garantit sa forme à l'exécution.
export async function parseCreateClothingInput(body: unknown): Promise<CreateClothingInput> {
  const dto = plainToInstance(CreateClothingInputDto, body)
  await validateInput(dto)
  return dto
}
```

---

## 3. Les classes Input (`backend/src/inputs/`)

Une classe de validation correspond à un corps de requête. Ses propriétés portent les
décorateurs class-validator :

```ts
export class CreateClothingInputDto {
  @Transform(trimString)
  @IsNotEmpty({ message: '… non vide.' })
  @IsString()
  @MaxLength(100)
  name!: string

  @IsInt({ message: '… entier positif.' })
  @Min(1)
  categoryId!: number

  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique({ message: 'Aucune couleur en double…' })
  @IsInt({ each: true })
  @Min(1, { each: true })
  colorIds!: number[]

  @IsOptional()
  @IsInt()
  brandId?: number | null
}
```

**Points clés** :

- `@IsOptional()` : saute la validation si la valeur est `undefined` **ou** `null`
  (champs facultatifs **nullables**, ex. `brandId`, `size`).
- `@ValidateIf((_o, v) => v !== undefined)` : ne saute que `undefined` (propriété
  **absente**) — utilisé pour les champs **non nullables** d'un PATCH, où `null` doit être
  refusé. C'est la distinction **absent ≠ null**.
- `@Transform(trimString)` : tronque les espaces de bord (class-transformer), avant la
  validation.
- `@Min(1, { each: true })` : applique la contrainte à chaque élément d'un tableau.
- **Pas de conversion implicite** des chaînes en nombres : `"1"` échoue `@IsInt`.

---

## 4. `plainToInstance()` puis `validate()`

`validators/helpers.ts` fournit `validateInput` :

```ts
export async function validateInput<T extends object>(instance: T): Promise<T> {
  const errors = await validate(instance, { whitelist: true, forbidNonWhitelisted: false })
  if (errors.length === 0) return instance
  // … mappe les erreurs en AppError (400 structure, 422 doublon)
}
```

- `plainToInstance(Classe, body)` : transforme le JSON en instance de la classe (applique
  `@Transform`, `@Type`).
- `validate(instance, { whitelist: true })` : exécute les décorateurs class-validator ;
  `whitelist: true` **retire les propriétés inconnues** (ex. `userId`, `foo`) de
  l'instance — c'est ainsi que le client ne peut pas fixer le propriétaire.
- Les erreurs sont converties en **`AppError`** : 400 (structure) ou 422 (doublon
  `arrayUnique`), en préservant le format `ApiError`.

---

## 5. La conversion en Presenter (`backend/src/presenters/`)

Les Presenters sont des **classes** avec `@Expose` et `@Type` :

```ts
export class ClothingPresenter {
  @Expose() id!: number
  @Expose() name!: string
  @Expose() imageUrl!: string
  @Expose()
  @Type(() => ColorPresenter)
  colors!: ColorPresenter[]
}
```

Le mapper construit un objet simple puis le convertit :

```ts
return plainToInstance(
  ClothingPresenter,
  { id: clothing.id, name: clothing.name, …, colors: [{ id, name, hexCode }, …] },
  { excludeExtraneousValues: true },
)
```

- `@Expose()` : seul ce champ est conservé.
- `@Type(() => ColorPresenter)` : chaque couleur (objet simple) devient une instance
  `ColorPresenter` (conversion imbriquée).
- `excludeExtraneousValues: true` : **aucun champ interne** (relations TypeORM, etc.) ne
  fuite dans la réponse JSON.

Le même principe s'applique à `OutfitPresenter` (avec `@Type(() => ClothingPresenter)` sur
`clothes`).

---

## 6. Avantages et limites des transformations automatiques

**Avantages** :

- validation déclarative et lisible (décorateurs) ;
- messages d'erreur uniformes et en français ;
- `whitelist` supprime les champs inconnus ;
- `@Expose`/`excludeExtraneousValues` garantit des réponses sans fuite.

**Limites** :

- la **conversion de type** n'est pas automatique (`"1"` reste une chaîne) : il faut être
  explicite (`@Type(() => Number)`) — Wearly choisit de **ne pas** convertir les nombres ;
- les **règles métier dépendantes de la BDD** (existence d'une catégorie, d'une couleur,
  d'un vêtement) restent dans les **services/repositories** (requêtes SQL), pas dans les
  décorateurs ;
- la distinction `absent` / `null` demande une attention particulière
  (`@IsOptional` vs `@ValidateIf`).

---

## 7. Exemples réels dans Wearly

- **Inputs** : `backend/src/inputs/clothing.input.ts`, `backend/src/inputs/outfit.input.ts`,
  `backend/src/inputs/avatar.input.ts`, `backend/src/inputs/body-measurement.input.ts`.
- **`plainToInstance` + `validate`** : `backend/src/validators/helpers.ts` (`validateInput`).
- **Presenters** : `backend/src/presenters/clothing.presenter.ts`,
  `backend/src/presenters/outfit.presenter.ts`, `backend/src/presenters/color.presenter.ts`,
  `backend/src/presenters/avatar.presenter.ts`,
  `backend/src/presenters/body-measurement.presenter.ts`.
- **Mappers** : `backend/src/mappers/clothing.mapper.ts`, `outfit.mapper.ts`, `color.mapper.ts`,
  `avatar.mapper.ts`, `body-measurement.mapper.ts`.

### Le décorateur personnalisé `@IsMeasurement`

Pour les mensurations (`DECIMAL(5,2)`), aucun décorateur standard ne suffit à exprimer
« nombre fini, strictement positif, ≤ 999,99, au plus 2 décimales » **sans arrondi
silencieux**. Wearly définit donc un décorateur sur mesure
(`backend/src/validators/measurement.ts`) via `@ValidatorConstraint` + `registerDecorator`
(le même mécanisme que `@MaxByteLength`) :

```ts
validate(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return false
  if (value < 0.01 || value > 999.99) return false
  const scaled = value * 100
  return Math.abs(scaled - Math.round(scaled)) < 1e-6 // au plus 2 décimales
}
```

La comparaison `scaled - Math.round(scaled)` (avec tolérance `1e-6`) détecte proprement
une valeur trop précise (ex. `1.234`) sans être victime des arrondis flottants, ni des
écritures scientifiques (`1e-7`) — ces dernières étant de toute façon rejetées par la borne
minimale `0.01`.

---

## 8. Chaîne complète

```
JSON HTTP (unknown)
   → plainToInstance(CreateClothingInputDto, body)   [class-transformer]
   → validate()                                      [class-validator]
   → AppError (400/422) ou Input typé
   → service (règles métier + vérifications BDD)
   → repository (TypeORM, transaction)
   → entité TypeORM
   → mapper : plainToInstance(ClothingPresenter, …)  [class-transformer]
   → Presenter (JSON propre, sans fuite)
```
