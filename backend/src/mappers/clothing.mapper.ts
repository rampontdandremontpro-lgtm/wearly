import type { Clothing } from '../entities/Clothing'
import type { ClothingPresenter, ClothingPreviewPresenter } from '../../../shared'
import { toColorPresenter } from './color.mapper'

/**
 * Transforme une entité `Clothing` (avec sa relation `clothingColors.color` chargée)
 * en `ClothingPresenter`. Une relation obligatoire non chargée lève une erreur
 * (plutôt que de renvoyer silencieusement un tableau vide).
 */
export function toClothingPresenter(clothing: Clothing): ClothingPresenter {
  if (!clothing.clothingColors) {
    throw new Error('Mapper Clothing : la relation « clothingColors » doit être chargée.')
  }
  const colors = clothing.clothingColors
    .map((clothingColor) => {
      if (!clothingColor.color) {
        throw new Error('Mapper Clothing : la relation « clothingColors.color » doit être chargée.')
      }
      return toColorPresenter(clothingColor.color)
    })
    .sort((a, b) => a.name.localeCompare(b.name))

  return {
    id: clothing.id,
    userId: clothing.userId,
    categoryId: clothing.categoryId,
    brandId: clothing.brandId,
    name: clothing.name,
    imageUrl: clothing.imageUrl,
    size: clothing.size,
    isFavorite: clothing.isFavorite,
    colors,
  }
}

/** Transforme une entité `Clothing` en aperçu allégé (liste compacte). */
export function toClothingPreviewPresenter(clothing: Clothing): ClothingPreviewPresenter {
  return {
    id: clothing.id,
    name: clothing.name,
    imageUrl: clothing.imageUrl,
    isFavorite: clothing.isFavorite,
  }
}
