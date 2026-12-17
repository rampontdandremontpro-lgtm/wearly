# API Wearly — Documentation technique

Documentation des routes **réellement implémentées** (mission 3). Le périmètre couvre
la santé de l'API, les référentiels en lecture seule et le **CRUD des vêtements**.

- Base URL : `http://localhost:3000`
- Format : JSON (`Content-Type: application/json`)
- Convention : **camelCase** dans les réponses JSON, **snake_case** en SQL (la
  conversion est réalisée dans la couche `repositories`).

---

## Compte de démonstration

Il n'y a **pas d'authentification** pendant le cours. Toutes les opérations sont
rattachées au compte de démonstration **`id = 1`**, fixé côté serveur
(`DEMO_USER_ID`). Le client **ne fournit jamais de `userId`** : toute valeur envoyée
dans le corps d'une requête est ignorée.

---

## Format d'erreur commun

Toute erreur renvoie le format :

```json
{
  "error": {
    "code": "BAD_REQUEST",
    "message": "Description lisible",
    "details": { "champ": "Précision éventuelle" }
  }
}
```

`details` est facultatif (`Record<string, string>`).

| Statut HTTP | Code normalisé | Signification |
|-------------|----------------|---------------|
| 200 | — | Succès (lecture, modification) |
| 201 | — | Création |
| 204 | — | Suppression réussie (pas de corps) |
| 400 | `BAD_REQUEST` | Requête mal formée (JSON invalide, type/champ manquant, id invalide) |
| 404 | `NOT_FOUND` | Ressource inexistante |
| 409 | `CONFLICT` | Conflit métier (suppression qui viderait une tenue) |
| 422 | `VALIDATION_ERROR` | Données invalides (référence inexistante, couleurs en double) |
| 500 | `INTERNAL_SERVER_ERROR` | Erreur interne (aucun détail exposé) |
| 503 | `DATABASE_UNAVAILABLE` | Base de données indisponible |

> Les requêtes SQL, identifiants et détails internes ne sont **jamais** renvoyés au
> client (cf. `middlewares/errorHandler.ts`).

---

## Routes

### Santé

| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/health` | Vérifie la connexion à la base (`SELECT 1`). `200` si OK, `503` sinon. En mode test uniquement (`EXPOSE_DB_NAME=1`), la réponse inclut `database` (nom de la base réellement connectée) pour permettre aux scripts de test de vérifier la base avant toute écriture. |

### Référentiels (lecture seule)

| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/categories` | Liste des catégories (`[{ id, name }]`), triées par nom |
| GET | `/api/brands` | Liste des marques (`[{ id, name }]`), triées par nom |
| GET | `/api/colors` | Liste des couleurs (`[{ id, name, hexCode }]`), triées par nom |

### Vêtements

| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/clothes` | Liste des vêtements du compte démo. Filtre optionnel `?categoryId=N` |
| GET | `/api/clothes/:id` | Détail d'un vêtement (avec ses couleurs) |
| POST | `/api/clothes` | Crée un vêtement (avec ses couleurs) → `201` |
| PATCH | `/api/clothes/:id` | Modifie partiellement un vêtement (et ses couleurs si `colorIds`) |
| DELETE | `/api/clothes/:id` | Supprime un vêtement → `204` (ou `409` si la tenue deviendrait vide) |

Chaque vêtement renvoyé est de la forme `ClothingWithColors` :

```json
{
  "id": 1,
  "userId": 1,
  "categoryId": 1,
  "brandId": null,
  "name": "T-shirt blanc",
  "imageUrl": "/images/tshirt.jpg",
  "size": "M",
  "isFavorite": true,
  "colors": [{ "id": 1, "name": "Blanc", "hexCode": "#FFFFFF" }]
}
```

#### Corps de création (`POST`)

```json
{
  "name": "Veste multicolore",
  "categoryId": 1,
  "brandId": 1,
  "imageUrl": "/images/veste.jpg",
  "size": "M",
  "colorIds": [1, 2],
  "isFavorite": true
}
```

Champs obligatoires : `name`, `categoryId`, `imageUrl`, `colorIds` (au moins une
couleur). `brandId` et `size` sont facultatifs (nullable). `isFavorite` est facultatif
(`false` par défaut).

#### Corps de modification (`PATCH`)

Tous les champs sont facultatifs. Exemple :

```json
{ "name": "Nouveau nom", "colorIds": [3] }
```

- Si `colorIds` est fourni, les couleurs du vêtement sont **remplacées**.
- `brandId: null` ou `size: null` efface la valeur correspondante.

### Tenues

| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/outfits` | Liste des tenues (triées par `createdAt` décroissant puis `id` décroissant) |
| GET | `/api/outfits/:id` | Détail d'une tenue (vêtements + couleurs) |
| POST | `/api/outfits` | Crée une tenue → `201` |
| PATCH | `/api/outfits/:id` | Modifie partiellement une tenue |
| DELETE | `/api/outfits/:id` | Supprime une tenue (les vêtements sont conservés) → `204` |

Réponse `OutfitPresenter` :

```json
{
  "id": 1,
  "userId": 1,
  "name": "Look casual",
  "description": "Une tenue pour tous les jours",
  "createdAt": "2026-12-16T12:23:09.000Z",
  "clothes": [
    {
      "id": 1,
      "userId": 1,
      "categoryId": 1,
      "brandId": 1,
      "name": "T-shirt blanc",
      "imageUrl": "/images/tshirt.jpg",
      "size": "M",
      "isFavorite": true,
      "colors": [{ "id": 1, "name": "Blanc", "hexCode": "#FFFFFF" }]
    }
  ]
}
```

`clothes` est un tableau de `ClothingPresenter` (chaque vêtement contient son tableau
`colors`).

#### Corps de création (`POST`)

```json
{ "name": "Look casual", "description": "…", "clothingIds": [1, 2] }
```

- `name` obligatoire (≤ 100 caractères) ; `description` facultative et nullable ;
- `clothingIds` : tableau **non vide** d'identifiants de vêtements, **sans doublon**, tous
existants et appartenant au compte démo.

#### Corps de modification (`PATCH`)

Tous les champs sont facultatifs. Si `clothingIds` est fourni, les vêtements de la tenue
sont **remplacés** ; `description: null` efface la description.

#### Relations et concurrence

- La tenue est reliée aux vêtements via la table de jointure `outfit_clothes`
  (entités `Outfit` → `OutfitClothing` → `Clothing`).
- Création, modification et suppression s'exécutent dans une **transaction** TypeORM,
  précédée d'un **verrou pessimiste sur le propriétaire** (`lockOwner`), partagé avec le
  dressing : une création/modification de tenue concurrente à une suppression de vêtement
  ne peut jamais produire une tenue vide ou invalide.
- Supprimer une tenue supprime ses associations (`ON DELETE CASCADE`) **sans** supprimer
  les vêtements associés.

### Avatar

| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/avatar` | Avatar du compte démo (`404` si aucun) |
| POST | `/api/avatar` | Crée l'avatar → `201` (`409` si déjà présent) |
| PATCH | `/api/avatar` | Modifie partiellement l'avatar |
| DELETE | `/api/avatar` | Supprime l'avatar (et ses mensurations) → `204` |
| GET | `/api/avatar/measurements` | Mensurations de l'avatar (`404` si absentes) |
| PUT | `/api/avatar/measurements` | Crée ou remplace intégralement les mensurations |
| DELETE | `/api/avatar/measurements` | Supprime les mensurations → `204` |

L'avatar est **unique** pour le compte de démonstration (`user_id` UNIQUE). Réponse
`AvatarPresenter` :

```json
{
  "id": 1,
  "userId": 1,
  "baseModel": "female",
  "morphology": "X",
  "skinColor": "#702B3C",
  "createdAt": "2026-12-16T13:23:09.000Z"
}
```

- `baseModel` : `"female"` ou `"male"` (obligatoire à la création).
- `morphology` : `"A" | "V" | "H" | "X" | "O"` ou `null` (facultatif).
- `skinColor` : couleur hexadécimale `#RRGGBB` ou `null` (facultatif).
- `id`, `userId` et `createdAt` sont contrôlés par le serveur.

#### Corps de création (`POST`)

```json
{ "baseModel": "female", "morphology": "X", "skinColor": "#702B3C" }
```

#### Corps de modification (`PATCH`)

Tous les champs sont facultatifs. `morphology: null` ou `skinColor: null` efface la valeur.

#### Mensurations (`PUT /api/avatar/measurements`)

Les cinq propriétés sont **exigées**, chacune étant un nombre valide ou `null` :

```json
{ "heightCm": 170.5, "weightKg": 65, "chestCm": 90.25, "waistCm": 75, "hipCm": 98 }
```

- Valeurs compatibles `DECIMAL(5,2)` : finies, strictement positives (`0.01` à `999.99`),
  au plus 2 décimales (aucun arrondi silencieux).
- Réponse `BodyMeasurementPresenter` : `{ id, avatarId, heightCm, weightKg, chestCm,
  waistCm, hipCm }` (nombres ou `null`).

---

## Règles métier appliquées

1. Compte de démonstration `id = 1` fixé côté serveur ; `userId` client ignoré.
2. Validation **à l'exécution** (pas seulement TypeScript) : champs obligatoires,
   types, entiers positifs.
3. Vérification de l'existence des catégories, marques et couleurs (`422` sinon).
4. Refus des associations de couleurs **en double** (`422`).
5. Requêtes SQL **paramétrées** (aucune concaténation de valeurs).
6. **Transactions** pour créer/modifier un vêtement et ses associations de couleurs.
7. Suppression interdite si elle **viderait une tenue** (`409`), avec verrouillage
   transactionnel (`SELECT … FOR UPDATE`).
8. Toutes les opérations sont limitées au **propriétaire** du dressing (`user_id = 1`).
9. **Tenues** : nom obligatoire (≤ 100), description facultative/nullable, `clothingIds`
   non vide et sans doublon ; tous les vêtements doivent exister et appartenir au compte
   (`422` sinon) ; PATCH sans champ reconnu refusé (`400`).
10. Toutes les mutations (vêtements **et** tenues) partagent le même **verrou pessimiste
    sur le propriétaire**, garantissant l'absence de tenue vide ou invalide en cas de
    concurrence.
11. **Avatar** : unique par compte (`user_id` UNIQUE) ; création concurrente refusée par
    le verrou propriétaire (`409` en double) ; suppression de l'avatar = cascade des
    mensurations, sans toucher aux vêtements ni aux tenues.
12. **Mensurations** : un seul enregistrement par avatar (`avatar_id` UNIQUE) ; `PUT`
    remplace intégralement ; valeurs `DECIMAL(5,2)` finies, strictement positives, au plus
    2 décimales (aucun arrondi silencieux).
13. Aucune route avatar/mensurations n'accepte de `userId` ni d'`avatarId` côté client :
    tout est rattaché au compte de démonstration côté serveur.

---

## Architecture backend

| Couche | Rôle |
|--------|------|
| `routes/` | Définit les endpoints (méthode + chemin) et délègue aux contrôleurs. |
| `controllers/` | Parse la requête (paramètres, corps), appelle les services, formate la réponse HTTP. |
| `services/` | Règles métier, orchestration, vérification des références. |
| `repositories/` | Accès aux données via TypeORM (Repository, QueryBuilder, transactions). |
| `mappers/` | Conversion entité TypeORM → Presenter/DTO partagé (dates, DECIMAL, relations). |
| `validators/` | Validation à l'exécution des entrées HTTP (traitées comme `unknown`). |
| `entities/` | Entités TypeORM : mapping des 10 tables (décorateurs `@Entity`, `@Column`, relations). |
| `middlewares/` | Préoccupations transverses : gestion d'erreurs, 404, enveloppe des handlers async. |
| `config/` | Configuration validée (`env.ts`), `data-source.ts` (TypeORM), constantes. |

Les référentiels en lecture seule (`categories`, `brands`, `colors`) n'ont **pas de
couche service** : ils n'embarquent aucune règle métier (contrôleur → repository direct).

Les entités TypeORM ne sont **jamais exposées** dans les réponses HTTP : les
repositories les convertissent en interfaces partagées (`shared/types`).

---

## Base de test isolée

Les tests d'**écriture et de suppression** sont réalisés sur une base isolée
`wearly_test` (même schéma que `wearly`, données minimales), afin de ne jamais altérer
les données de démonstration ni les anciennes bases XAMPP. L'application est lancée
avec `DB_NAME=wearly_test` sur un port dédié pour ces tests.
