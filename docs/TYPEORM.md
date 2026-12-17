# TypeORM dans Wearly — Documentation pédagogique

Ce document explique les notions liées à **TypeORM**, l'ORM utilisé côté backend de
Wearly. Chaque notion est présentée avec sa définition, son rôle et un exemple concret
dans le projet.

---

## 1. Qu'est-ce qu'un ORM ?

Un **ORM** (*Object-Relational Mapping*, « mapping objet-relationnel ») est une couche
logicielle qui fait le lien entre :

- d'un côté, le **monde objet** de notre code (des classes TypeScript : `Clothing`,
  `Outfit`, `Category`…) ;
- de l'autre, le **monde relationnel** de la base de données (des tables SQL : `clothes`,
  `outfits`, `categories`…).

Concrètement, l'ORM nous évite d'écrire du SQL à la main : on manipule des objets, et
l'ORM traduit ces manipulations en requêtes SQL (et vice-versa).

| Sans ORM (mysql2) | Avec ORM (TypeORM) |
|---|---|
| `SELECT id, name FROM categories` | `categoryRepository.find()` |
| Lire/convertir les lignes `snake_case` à la main | L'ORM hydrate des objets automatiquement |

> Dans Wearly, le passage à TypeORM remplace nos requêtes SQL manuelles (mission 3) par
> des appels orientés objets, **sans changer les routes ni les contrats de l'API**.

---

## 2. Présentation de TypeORM

**TypeORM** est un ORM pour TypeScript/JavaScript. Il supporte de nombreuses bases
(MySQL, MariaDB, PostgreSQL, SQLite…) et plusieurs patterns :

- **Data Mapper** : les entités sont de simples classes « bêtes », et toute la logique
  d'accès aux données vit dans des **repositories** (c'est le pattern utilisé dans Wearly).
- **Active Record** : l'entité embarque elle-même les méthodes `save()`, `find()`…

TypeORM s'appuie sur :

- des **décorateurs** (`@Entity`, `@Column`, `@ManyToOne`…) pour déclarer le mapping ;
- `reflect-metadata` pour stocker ces métadonnées au runtime ;
- un **driver** (ici `mysql2`) pour communiquer réellement avec MariaDB.

---

## 3. Installation et configuration

```bash
cd backend
npm install typeorm reflect-metadata
# mysql2 était déjà installé et sert de pilote de connexion.
```

Côté `tsconfig.json`, deux options sont indispensables pour les décorateurs :

```json
{
  "experimentalDecorators": true,
  "emitDecoratorMetadata": true
}
```

- `experimentalDecorators` autorise la syntaxe `@Decorateur`.
- `emitDecoratorMetadata` fait émettre à TypeScript les métadonnées de type
  (`design:type`) utilisées par TypeORM.

> ⚠️ **Compatibilité ESM / tsx** : `tsx` (basé sur esbuild) ne gère pas correctement
> `emitDecoratorMetadata` et les imports circulaires des entités. Le backend Wearly a donc
> été basculé en **CommonJS** et le workflow de développement utilise la **compilation
> TypeScript** (`tsc --watch` + `node --watch`) plutôt que `tsx`.

`reflect-metadata` doit être importé **une fois** au démarrage (`index.ts` et
`config/data-source.ts`).

---

## 4. Le DataSource

Le **`DataSource`** est l'objet central de TypeORM : il représente **une connexion à une
base de données**. Il contient la configuration (type, hôte, identifiants, base) et la
liste des **entités**.

Dans Wearly : `backend/src/config/data-source.ts`.

```ts
export const AppDataSource = new DataSource({
  type: 'mariadb',            // pilote mysql2
  host: db.host,
  port: db.port,
  username: db.user,
  password: db.password,
  database: db.name,
  entities: [User, Category, …, BodyMeasurement],
  synchronize: false,         // ne modifie JAMAIS le schéma
  dropSchema: false,          // aucun DROP
  migrationsRun: false,       // aucune migration automatique
})
```

Points clés :

- `synchronize: false` : TypeORM **ne touche pas** au schéma existant (créé par
  `database/schema.sql`).
- `dropSchema: false` et `migrationsRun: false` : aucune suppression ni migration auto.
- Le compte utilisé est **`wearly_app`** (jamais `root`).

Initialisation/fermeture (dans `index.ts`) :

```ts
AppDataSource.initialize()          // ouvre la connexion (non bloquant pour /api/health)
  .then(() => console.log('connexion établie'))
  .catch((err) => console.error(err))

// à l'arrêt :
await AppDataSource.destroy()       // ferme proprement la connexion
```

Un helper `requireDataSource()` vérifie `AppDataSource.isInitialized` et lève une erreur
**503** si la base n'est pas disponible.

---

## 5. Classes et entités

Une **entité** est une classe TypeScript qui représente une table. Le décorateur
`@Entity('nom_de_table')` l'associe à une table SQL.

```ts
@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number

  @Column({ type: 'varchar', length: 100, unique: true })
  name!: string
}
```

Convention Wearly : les **propriétés** sont en `camelCase` (`imageUrl`, `isFavorite`),
les **colonnes** en `snake_case` (`image_url`, `is_favorite`), grâce à `@Column({ name: … })`.

TypeORM déclare explicitement le type SQL de chaque colonne (`varchar`, `int unsigned`,
`char(7)`, `decimal(5,2)`, `enum`, `boolean`, `datetime`, `text`…) :

```ts
@Column({ type: 'varchar', length: 2048, name: 'image_url' })
imageUrl!: string

@Column({ type: 'boolean', name: 'is_favorite', default: false })
isFavorite!: boolean

@Column({ type: 'decimal', precision: 5, scale: 2, name: 'height_cm', nullable: true })
heightCm!: string | null

@Column({ type: 'enum', enum: ['female', 'male'], name: 'base_model' })
baseModel!: 'female' | 'male'
```

Conversions automatiques opérées par TypeORM :

- `boolean` ⇄ `TINYINT(1)` (0/1) ;
- `datetime` ⇄ objet `Date` JavaScript ;
- `decimal` ⇄ **chaîne** JavaScript (pour éviter la perte de précision).

---

## 6. Les décorateurs TypeScript

Un **décorateur** est une fonction préfixée `@` qui s'applique à une classe, une propriété
ou une méthode, pour lui attacher des **métadonnées**. TypeORM les lit ensuite pour
construire son mapping.

Décorateurs utilisés dans Wearly :

| Décorateur | Rôle |
|---|---|
| `@Entity('table')` | associe la classe à une table |
| `@Column({…})` | définit une colonne (type, longueur, null, défaut…) |
| `@PrimaryGeneratedColumn` | clé primaire auto-incrémentée |
| `@PrimaryColumn` | clé primaire « manuelle » (tables de jointure) |
| `@OneToOne` / `@OneToMany` / `@ManyToOne` | relations |
| `@JoinColumn({ name: … })` | nom de la colonne FK côté « propriétaire » |
| `@Index('nom', [cols])` | déclare un index (simple ou composite) |
| `@Unique` / `unique: true` | contrainte d'unicité |
| `@Check('nom', 'expr')` | contrainte CHECK (métadonnées uniquement) |

---

## 7. Relations et cardinalités

TypeORM traduit les **clés étrangères** en relations entre classes.

- **`@ManyToOne`** : plusieurs vêtements → une catégorie (côté « propriétaire » de la FK).

```ts
@ManyToOne(() => Category, { onDelete: 'RESTRICT' })
@JoinColumn({ name: 'category_id' })
category!: Category
```

- **`@OneToMany`** : un utilisateur → plusieurs vêtements (côté inverse).

```ts
@OneToMany(() => Clothing, (clothing) => clothing.user)
clothings!: Clothing[]
```

- **`@OneToOne`** : un avatar ⇄ des mensurations (relation 1:1).

```ts
@OneToOne(() => BodyMeasurement, (bm) => bm.avatar)
@JoinColumn({ name: 'avatar_id' })
bodyMeasurement!: BodyMeasurement
```

Les **tables de jointure** (`clothing_colors`, `outfit_clothes`) sont modélisées comme de
vraies entités à **clé primaire composée** :

```ts
@Entity('clothing_colors')
export class ClothingColor {
  @PrimaryColumn({ name: 'clothes_id', type: 'int', unsigned: true })
  clothingId!: number

  @PrimaryColumn({ name: 'color_id', type: 'int', unsigned: true })
  colorId!: number
  // + @ManyToOne vers Clothing et Color
}
```

La fonction fléchée `() => Category` **diffère** la résolution de la classe cible : elle
évite les problèmes d'imports circulaires entre entités.

Les règles `ON DELETE` sont exprimées via `onDelete` : `'RESTRICT'`, `'SET NULL'`,
`'CASCADE'` (exactement comme dans `schema.sql`).

---

## 8. Le Repository

Un **Repository** est un objet qui regroupe les opérations de lecture/écriture pour **une
entité** : `find`, `findOne`, `save`, `insert`, `update`, `delete`, `countBy`…

```ts
const categoryRepository = AppDataSource.getRepository(Category)
const categories = await categoryRepository.find({ order: { name: 'ASC' } })
```

Dans Wearly, la couche `repositories/` (catégories, marques, couleurs, vêtements) utilise
ces repositories TypeORM. Chaque fonction retourne un **DTO partagé** (`Category`,
`ClothingWithColors`…), jamais l'entité TypeORM directement.

---

## 9. L'EntityManager

L'**`EntityManager`** est un « super-repository » qui donne accès aux repositories de
**toutes** les entités. Il est surtout utilisé **dans une transaction**, où toutes les
opérations doivent passer par le même manager :

```ts
AppDataSource.transaction(async (manager) => {
  await manager.getRepository(Clothing).save(…)
  await manager.getRepository(ClothingColor).insert(…)
})
```

Règle Wearly : pour toute opération transactionnelle, on utilise **exclusivement
l'EntityManager transactionnel** (jamais le `AppDataSource` global), afin que toutes les
écritures appartiennent à la même transaction.

---

## 10. Le QueryBuilder

Le **QueryBuilder** construit des requêtes SQL de façon programmatique et typée, pour les
cas plus complexes que `find()`. Il est utilisé dans Wearly pour le verrouillage pessimiste
et la détection des tenues qui deviendraient vides :

```ts
manager.createQueryBuilder()
  .select('oc2.outfit_id', 'outfitId')
  .from(OutfitClothing, 'oc1')
  .innerJoin(OutfitClothing, 'oc2', 'oc2.outfit_id = oc1.outfit_id')
  .where('oc1.clothes_id = :clothingId', { clothingId: id })
  .groupBy('oc2.outfit_id')
  .having('COUNT(*) = 1')
  .getRawMany()
```

Ici, un **self-join** permet de trouver les tenues qui ne contiennent qu'un seul vêtement
(celui qu'on s'apprête à supprimer).

---

## 11. Les transactions

Une **transaction** regroupe plusieurs écritures qui doivent réussir **toutes ou aucune**
(atomicité). Si une écriture échoue, tout est annulé (rollback).

```ts
await AppDataSource.transaction(async (manager) => {
  const saved = await manager.getRepository(Clothing).save(clothing)  // 1re écriture
  await manager.getRepository(ClothingColor).insert(colorRows)        // 2e écriture
}) // commit automatique si aucune erreur, rollback sinon
```

Création et modification d'un vêtement utilisent une transaction : le vêtement et ses
associations de couleurs sont enregistrés ensemble.

---

## 12. Le verrouillage pessimiste

Le **verrouillage pessimiste** (`SELECT … FOR UPDATE`) pose un verrou sur une ligne pendant
toute la transaction, empêchant une autre transaction de la modifier concurremment.

Dans Wearly, chaque mutation commence par verrouiller **la ligne du propriétaire**
(`users.id = 1`) :

```ts
await manager.getRepository(User)
  .createQueryBuilder('user')
  .setLock('pessimistic_write')
  .where('user.id = :userId', { userId })
  .getOne()
```

Ce **verrou sur le propriétaire** sérialise toutes les écritures du dressing. Conséquence :
deux suppressions concurrentes de vêtements d'une même tenue ne peuvent pas laisser la
tenue vide (l'une réussit, l'autre reçoit un conflit 409).

Le vêtement lui-même est aussi verrouillé lors de sa modification/suppression :

```ts
clothingRepo.findOne({ where: { id, userId }, lock: { mode: 'pessimistic_write' } })
```

---

## 13. Migrations et synchronisation

- **`synchronize`** : TypeORM compare les entités au schéma et l'ajuste automatiquement.
  **Dangereux en production** : il peut modifier/détruire des données. Dans Wearly,
  `synchronize: false`.
- **Migrations** : fichiers versionnés qui décrivent les évolutions du schéma, appliqués
  explicitement (`migration:run`). C'est la bonne pratique en production.

**Stratégie Wearly** (préparée, non appliquée) :

1. Le schéma de référence reste `database/schema.sql` (source de vérité, appliqué à la main).
2. TypeORM est configuré en `synchronize: false`, `dropSchema: false`, `migrationsRun: false`.
3. À l'avenir, chaque évolution du schéma sera décrite par une **migration TypeORM**
   (`npx typeorm migration:create`) validée, puis appliquée via `migration:run` — jamais
   par synchronisation automatique.

---

## 14. Exemples concrets de requêtes dans Wearly

### Lister les vêtements (avec leurs couleurs)

```ts
AppDataSource.getRepository(Clothing).find({
  where: { userId: DEMO_USER_ID, categoryId },        // filtre
  relations: { clothingColors: { color: true } },     // jointures imbriquées
  order: { id: 'DESC' },
})
```

### Vérifier qu'une couleur existe

```ts
AppDataSource.getRepository(Color).find({ where: { id: In(ids) } })
```

### Insérer les associations vêtement ↔ couleurs en une fois

```ts
manager.getRepository(ClothingColor).insert(colorIds.map((colorId) => ({ clothingId, colorId })))
```

---

## 15. Entité TypeORM vs contrats partagés (DTO/Presenter)

| | Entité TypeORM (`entities/`) | DTO / Presenter partagés (`shared/`) |
|---|---|---|
| Rôle | Mapping vers la base (tables, colonnes, relations) | Contrat de données/API entre backend et frontend |
| Décorateurs | Oui (`@Entity`, `@Column`…) | Non |
| Fichiers | `backend/src/entities/*.ts` | `shared/dtos/*`, `shared/presenters/*` |
| Usage | Côté backend uniquement | Côté backend **et** frontend |
| Exposition HTTP | **Jamais** directement | Oui (via les Presenters) |

Règle : les **mappers** (`backend/src/mappers/`) convertissent les entités en
DTOs/Presenters partagés avant de les renvoyer, et TypeORM n'est **jamais importé dans
le frontend**. Voir aussi `docs/TYPESCRIPT.md`.

---

## 16. Comparaison : ancien code SQL manuel vs TypeORM

**Avant (mission 3, mysql2)** :

```ts
const [rows] = await pool.query('SELECT id, name FROM categories ORDER BY name')
return rows.map((r) => ({ id: r.id, name: r.name }))
```

**Après (mission 3 bis, TypeORM)** :

```ts
const categories = await requireDataSource().getRepository(Category).find({ order: { name: 'ASC' } })
return categories.map((c) => ({ id: c.id, name: c.name }))
```

Avantages de TypeORM ici : plus de SQL en dur, mapping automatique `snake_case` →
`camelCase`, relations chargées via `relations`, transactions et verrouillage intégrés,
code plus lisible et moins répétitif. Le prix : une couche d'abstraction à comprendre et
à configurer.

---

## 17. Relations 1:1 de l'avatar (`users` ↔ `avatars` ↔ `body_measurements`)

L'avatar illustre deux relations **one-to-one** successives, protégées par des
contraintes UNIQUE :

```
users (1) ──<1:1>── avatars (1) ──<1:1>── body_measurements
  id               user_id UNIQUE          avatar_id UNIQUE
```

- `Avatar.userId` est `@Column({ unique: true })` + `@OneToOne(() => User)` avec
  `@JoinColumn({ name: 'user_id' })` : un utilisateur possède **au plus un** avatar.
- `BodyMeasurement.avatarId` est `@Column({ unique: true })` + `@OneToOne(() => Avatar)`
  avec `@JoinColumn({ name: 'avatar_id' })` : un avatar possède **au plus un**
  enregistrement de mensurations.
- La FK `body_measurements.avatar_id` est en **`ON DELETE CASCADE`** : supprimer un avatar
  supprime ses mensurations, sans toucher aux vêtements ni aux tenues (la FK
  `avatars.user_id` est en `ON DELETE RESTRICT`).

### Concurrence et transactions

Comme pour le dressing, chaque écriture avatar/mensurations s'exécute dans une
`dataSource.transaction()`, **précédée du verrou pessimiste sur `users`**
(`lockOwner`) — le même point de sérialisation que les vêtements et tenues. Ce verrou
garantit qu'une double création d'avatar ne peut pas violer `UNIQUE(user_id)` : le
second appel attend le verrou puis détecte l'existence et renvoie `409`.

Le `PUT /api/avatar/measurements` est un **upsert transactionnel** : après verrou,
l'existence des mensurations est testée (`findOne … FOR UPDATE`), puis l'enregistrement
est mis à jour ou inséré. `UNIQUE(avatar_id)` empêche tout doublon résiduel.

### Conversion DECIMAL explicite

La colonne `DECIMAL(5,2)` est lue par TypeORM comme une **chaîne** (`'170.50'`). Le mapper
`body-measurement.mapper.ts` la convertit en `number | null` via `Number(value)` en
vérifiant `Number.isFinite` (refus d'une valeur non finie). À l'écriture, le nombre validé
est converti en chaîne via `toFixed(2)` (exact, car la précision est déjà contrôlée).
