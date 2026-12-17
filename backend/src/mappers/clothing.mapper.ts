import { plainToInstance } from 'class-transformer'
import type { Clothing } from '../entities/Clothing'
import type { ClothingPreviewPresenter } from '../../../shared'
import { ClothingPresenter } from '../presenters/clothing.presenter'

/**
 * Transforme une entité `Clothing` (avec sa relation `clothingColors.color` chargée)
 * en `ClothingPresenter`. Une relation obligatoire non chargée lève une erreur
 * (plutôt que de renvoyer silencieusement un tableau vide).
 *
 * La conversion finale utilise `plainToInstance` : les couleurs (objets simples)
 * sont transformées en `ColorPresenter` grâce à `@Type`, et `excludeExtraneousValues`
 * garantit qu'aucun champ interne ne fuite.
 *
 * @param clothing  Entité TypeORM avec `clothingColors.color` chargé.
 * @returns         Instance `ClothingPresenter`.
 * @throws          Si une relation obligatoire n'est pas chargée.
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
      return { id: clothingColor.color.id, name: clothingColor.color.name, hexCode: clothingColor.color.hexCode }
    })
    .sort((a, b) => a.name.localeCompare(b.name))

  return plainToInstance(
    ClothingPresenter,
    {
      id: clothing.id,
      userId: clothing.userId,
      categoryId: clothing.categoryId,
      brandId: clothing.brandId,
      name: clothing.name,
      imageUrl: clothing.imageUrl,
      size: clothing.size,
      isFavorite: clothing.isFavorite,
      colors,
    },
    { excludeExtraneousValues: true },
  )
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
