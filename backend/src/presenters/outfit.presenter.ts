import { Expose, Type } from 'class-transformer'
import { ClothingPresenter } from './clothing.presenter'

/**
 * Presenter (classe) d'une tenue.
 * Compatible avec le contrat partagé `OutfitPresenter` (`shared/`).
 *
 * `@Type(() => ClothingPresenter)` convertit chaque élément du tableau `clothes`.
 */
export class OutfitPresenter {
  @Expose()
  id!: number

  @Expose()
  userId!: number

  @Expose()
  name!: string

  @Expose()
  description!: string | null

  @Expose()
  createdAt!: string

  @Expose()
  @Type(() => ClothingPresenter)
  clothes!: ClothingPresenter[]
}
