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

- **Backend** : `import type { … } from '../../../shared/types/index.js'`
- **Frontend** : via `frontend/src/types.ts` qui ré-exporte `../../shared/types`.
