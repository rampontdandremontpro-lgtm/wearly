/**
 * Types TypeScript partagés entre le frontend et le backend de Wearly.
 *
 * Convention : les entités et les réponses JSON utilisent le **camelCase**,
 * tandis que les colonnes SQL utilisent le **snake_case** (la conversion est
 * faite dans la couche `repositories` du backend).
 *
 * Les identifiants sont des nombres (`number`).
 */

/** Utilisateur (compte). */
export interface User {
  id: number
  username: string
  email: string
}

/** Catégorie de vêtement (Hauts, Bas, Chaussures…). */
export interface Category {
  id: number
  name: string
}

/** Marque de vêtement. */
export interface Brand {
  id: number
  name: string
}

/** Couleur (nom + code hexadécimal). */
export interface Color {
  id: number
  name: string
  hexCode: string
}

/** Vêtement. `brandId` et `size` sont facultatifs (nullable). */
export interface Clothing {
  id: number
  userId: number
  categoryId: number
  brandId: number | null
  name: string
  imageUrl: string
  size: string | null
  isFavorite: boolean
}

/** Tenue. `description` est facultative (nullable). */
export interface Outfit {
  id: number
  userId: number
  name: string
  description: string | null
  createdAt: string
}

/** Association vêtement ↔ couleur (table de jointure). */
export interface ClothingColor {
  clothingId: number
  colorId: number
}

/** Association tenue ↔ vêtement (table de jointure). */
export interface OutfitClothing {
  outfitId: number
  clothingId: number
}

/** Vêtement enrichi de la liste de ses couleurs. */
export interface ClothingWithColors extends Clothing {
  colors: Color[]
}

/**
 * Corps attendu pour créer un vêtement.
 * `id`, `userId` et `isFavorite` sont retirés de `Clothing` ; on ajoute
 * `colorIds` (obligatoire) et `isFavorite` (facultatif).
 */
export interface CreateClothing extends Omit<Clothing, 'id' | 'userId' | 'isFavorite'> {
  colorIds: number[]
  isFavorite?: boolean
}

/** Corps attendu pour modifier un vêtement (tous les champs facultatifs). */
export type UpdateClothing = Partial<CreateClothing>

/** Corps attendu pour créer une tenue. */
export interface CreateOutfit {
  name: string
  description?: string | null
  clothingIds: number[]
}

/** Tenue enrichie de la liste de ses vêtements (avec leurs couleurs). */
export interface OutfitWithClothes extends Outfit {
  clothes: ClothingWithColors[]
}

/** Format d'erreur commun renvoyé par l'API. */
export interface ApiError {
  error: {
    code: string
    message: string
    details?: Record<string, string>
  }
}
