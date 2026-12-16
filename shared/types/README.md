# shared/types

Types TypeScript partagés entre le frontend et le backend de Wearly.

Les types sont définis dans **`index.ts`** et exportés en camelCase (les colonnes SQL
restent en snake_case ; la conversion est faite dans la couche `repositories` du backend).

## Liste des types

- `User`, `Category`, `Brand`, `Color`
- `Clothing`, `Outfit`
- `ClothingColor`, `OutfitClothing` (tables de jointure)
- `ClothingWithColors`, `OutfitWithClothes` (entités enrichies)
- `CreateClothing`, `UpdateClothing`, `CreateOutfit` (corps de requêtes)
- `ApiError` (format d'erreur commun)

## Consommation

- **Backend** : `import type { … } from '../../../shared/types'`
- **Frontend** : via `frontend/src/types.ts` qui ré-exporte `../../shared/types`.

## À ne pas confondre

Ces interfaces sont des **contrats d'API** (forme des réponses JSON), distinctes des
**entités TypeORM** (`backend/src/entities/`) qui mappent les tables et ne sont jamais
exposées dans les réponses HTTP. Voir `docs/TYPEORM.md`, section « Entité TypeORM vs
interface TypeScript partagée ».
