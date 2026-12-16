/**
 * Point d'entrée du module partagé Wearly.
 *
 * Ce module contient uniquement des **contrats TypeScript** (aucun code runtime,
 * aucune dépendance serveur/TypeORM). Il est consommé par :
 *  - le backend (CommonJS) via `import type { … } from '../shared'` ;
 *  - le frontend (ESM/Vite) via `frontend/src/types.ts`.
 *
 * Organisation :
 *  - `dtos/`        : contrats de données (indépendants de TypeORM) ;
 *  - `inputs/`      : corps des requêtes (dérivés avec Omit / Partial / Pick) ;
 *  - `presenters/`  : contrats de sortie de l'API ;
 *  - `types/`       : types communs (ApiError).
 */
export type * from './dtos/user.dto'
export type * from './dtos/category.dto'
export type * from './dtos/brand.dto'
export type * from './dtos/color.dto'
export type * from './dtos/clothing.dto'
export type * from './dtos/outfit.dto'
export type * from './dtos/avatar.dto'
export type * from './dtos/body-measurement.dto'

export type * from './inputs/clothing.input'
export type * from './inputs/outfit.input'
export type * from './inputs/avatar.input'
export type * from './inputs/body-measurement.input'

export type * from './presenters/user.presenter'
export type * from './presenters/category.presenter'
export type * from './presenters/brand.presenter'
export type * from './presenters/color.presenter'
export type * from './presenters/clothing.presenter'
export type * from './presenters/outfit.presenter'
export type * from './presenters/avatar.presenter'
export type * from './presenters/body-measurement.presenter'

export type * from './types'
