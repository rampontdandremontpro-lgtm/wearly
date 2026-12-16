import type { Color } from '../entities/Color'
import type { ColorPresenter } from '../../../shared'

/** Transforme une entité `Color` en `ColorPresenter`. */
export function toColorPresenter(color: Color): ColorPresenter {
  return {
    id: color.id,
    name: color.name,
    hexCode: color.hexCode,
  }
}
