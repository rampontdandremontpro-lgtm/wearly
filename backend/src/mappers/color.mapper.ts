import { plainToInstance } from 'class-transformer'
import type { Color } from '../entities/Color'
import { ColorPresenter } from '../presenters/color.presenter'

/**
 * Transforme une entité `Color` en `ColorPresenter` (via `plainToInstance`).
 * Seuls les champs `@Expose` sont conservés.
 *
 * @param color  Entité TypeORM `Color`.
 * @returns      Instance `ColorPresenter`.
 */
export function toColorPresenter(color: Color): ColorPresenter {
  return plainToInstance(
    ColorPresenter,
    { id: color.id, name: color.name, hexCode: color.hexCode },
    { excludeExtraneousValues: true },
  )
}
