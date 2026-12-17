import { Expose, Type } from 'class-transformer'
import { ColorPresenter } from './color.presenter'

/**
 * Presenter (classe) d'un vêtement.
 * Compatible avec le contrat partagé `ClothingPresenter` (`shared/`).
 *
 * `@Type(() => ColorPresenter)` convertit chaque élément du tableau `colors` en
 * instance `ColorPresenter` lors d'un `plainToInstance`.
 */
export class ClothingPresenter {
  @Expose()
  id!: number

  @Expose()
  userId!: number

  @Expose()
  categoryId!: number

  @Expose()
  brandId!: number | null

  @Expose()
  name!: string

  @Expose()
  imageUrl!: string

  @Expose()
  size!: string | null

  @Expose()
  isFavorite!: boolean

  @Expose()
  @Type(() => ColorPresenter)
  colors!: ColorPresenter[]
}
