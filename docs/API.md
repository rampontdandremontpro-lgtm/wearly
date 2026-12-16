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
| GET | `/api/health` | Vérifie la connexion à la base (`SELECT 1`). `200` si OK, `503` sinon. |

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
