import type { ColorDto } from '../dtos/color.dto'

/** Contrat de sortie d'une couleur. */
export type ColorPresenter = Pick<ColorDto, 'id' | 'name' | 'hexCode'>
