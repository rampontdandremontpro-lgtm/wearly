import type { ClothingDto } from '../dtos/clothing.dto'

/**
 * Corps d'une création de vêtement.
 *
 * - `Omit` retire les propriétés non fournies par le client (`id`, `userId`) ainsi
 *   que celles que l'on rend facultatives (`isFavorite`, `brandId`, `size`).
 * - Le client fournit `colorIds` (jamais `userId` : le propriétaire est fixé côté serveur).
 */
export type CreateClothingInput = Omit<ClothingDto, 'id' | 'userId' | 'isFavorite' | 'brandId' | 'size'> & {
  brandId?: number | null
  size?: string | null
  isFavorite?: boolean
  colorIds: number[]
}

/** Corps d'une modification partielle de vêtement (PATCH). */
export type UpdateClothingInput = Partial<CreateClothingInput>

/** Filtre de la liste des vêtements (ex. `?categoryId=1`). */
export type ClothingFilterInput = Partial<Pick<ClothingDto, 'categoryId'>>
