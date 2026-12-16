import type { Outfit } from '../entities/Outfit'
import type { OutfitPresenter } from '../../../shared'
import { toClothingPresenter } from './clothing.mapper'

/**
 * Transforme une entité `Outfit` (avec sa relation `outfitClothes.clothing` chargée)
 * en `OutfitPresenter`. La date est convertie en chaîne ISO. Une relation obligatoire
 * non chargée lève une erreur.
 */
export function toOutfitPresenter(outfit: Outfit): OutfitPresenter {
  if (!outfit.outfitClothes) {
    throw new Error('Mapper Outfit : la relation « outfitClothes » doit être chargée.')
  }
  return {
    id: outfit.id,
    userId: outfit.userId,
    name: outfit.name,
    description: outfit.description,
    createdAt: outfit.createdAt.toISOString(),
    clothes: outfit.outfitClothes.map((outfitClothing) => {
      if (!outfitClothing.clothing) {
        throw new Error('Mapper Outfit : la relation « outfitClothes.clothing » doit être chargée.')
      }
      return toClothingPresenter(outfitClothing.clothing)
    }),
  }
}
