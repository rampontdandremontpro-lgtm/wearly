import type { ClothingDto } from '../dtos/clothing.dto'
import type { ColorPresenter } from './color.presenter'

/**
 * Contrat de sortie complet d'un vêtement (avec ses couleurs).
 * Conserve le format historique `ClothingWithColors` : un `ClothingDto` + `colors: ColorPresenter[]`.
 */
export type ClothingPresenter = ClothingDto & {
  colors: ColorPresenter[]
}

/** Aperçu allégé d'un vêtement (liste compacte, lookbook…). */
export type ClothingPreviewPresenter = Pick<ClothingDto, 'id' | 'name' | 'imageUrl' | 'isFavorite'>
