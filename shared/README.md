# Module partagé `shared/`

Ce module contient les **contrats TypeScript** partagés entre le frontend (ESM/Vite) et
le backend (CommonJS/Express). Il ne contient **aucun code runtime** : uniquement des
types (`interface` / `type`), effacés à la compilation.

> Règles strictes : **jamais** de TypeORM, mysql2, Express, d'entité BDD ni de secret ici.
> Chaque type possède **une seule source de vérité**.

## Organisation

```
shared/
├── dtos/          # Contrats de données (UserDto, ClothingDto, OutfitDto…)
├── inputs/        # Corps des requêtes (CreateClothingInput, …) — Omit / Partial / Pick
├── presenters/    # Contrats de sortie de l'API (ClothingPresenter, …)
├── types/         # Types communs (ApiError)
└── index.ts       # Point d'entrée (barrel `export type *`)
```

## Les quatre familles de types

| Famille | Rôle | Exemple |
|---------|------|---------|
| **DTO** | Contrat de données, indépendant de TypeORM | `ClothingDto` |
| **Input** | Données envoyées par le client (requête) | `CreateClothingInput` |
| **Presenter** | Données renvoyées par l'API (réponse) | `ClothingPresenter` |
| **Entity** | Mapping BDD, **côté backend uniquement** (`backend/src/entities/`) | classe `Clothing` |

## Consommation

- **Backend** : `import type { … } from '../shared'`
- **Frontend** : via `frontend/src/types.ts` (`export type * from '../../shared'`)

## Utilisation de Omit / Partial / Pick

```ts
export type CreateClothingInput = Omit<ClothingDto, 'id' | 'userId' | …> & { … }
export type UpdateClothingInput = Partial<CreateClothingInput>
export type ClothingFilterInput = Partial<Pick<ClothingDto, 'categoryId'>>
export type ClothingPreviewPresenter = Pick<ClothingDto, 'id' | 'name' | 'imageUrl' | 'isFavorite'>
```

Ces utilitaires **dérivent** des types (une seule source de vérité : le DTO) au lieu de
recopier les propriétés. Ils ne remplacent **pas** la validation à l'exécution (voir
`backend/src/validators/` et `docs/TYPESCRIPT.md`).
