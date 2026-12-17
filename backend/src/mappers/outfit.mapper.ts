import { plainToInstance } from 'class-transformer'
import type { Outfit } from '../entities/Outfit'
import { OutfitPresenter } from '../presenters/outfit.presenter'
import { toClothingPresenter } from './clothing.mapper'

/**
 * Transforme une entité `Outfit` (avec sa relation `outfitClothes.clothing` chargée)
 * en `OutfitPresenter`. La date est convertie en chaîne ISO, et les vêtements en
 * `ClothingPresenter` via `@Type`. Une relation obligatoire non chargée lève une erreur.
 *
 * @param outfit  Entité TypeORM avec les relations chargées.
 * @returns       Instance `OutfitPresenter`.
 * @throws        Si une relation obligatoire n'est pas chargée.
 */
export function toOutfitPresenter(outfit: Outfit): OutfitPresenter {
  if (!outfit.outfitClothes) {
    throw new Error('Mapper Outfit : la relation « outfitClothes » doit être chargée.')
  }
  return plainToInstance(
    OutfitPresenter,
    {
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
    },
    { excludeExtraneousValues: true },
  )
}
