import type { OutfitDto } from '../dtos/outfit.dto'
import type { ClothingPresenter } from './clothing.presenter'

/** Contrat de sortie d'une tenue (avec ses vêtements complets). */
export type OutfitPresenter = OutfitDto & {
  clothes: ClothingPresenter[]
}
