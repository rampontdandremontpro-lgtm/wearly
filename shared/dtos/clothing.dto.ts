/**
 * Contrat de données d'un vêtement.
 * `brandId` et `size` sont nullables ; les dates n'apparaissent pas ici.
 */
export interface ClothingDto {
  id: number
  userId: number
  categoryId: number
  brandId: number | null
  name: string
  imageUrl: string
  size: string | null
  isFavorite: boolean
}
