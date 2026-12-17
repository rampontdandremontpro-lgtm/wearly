import { Expose } from 'class-transformer'

/**
 * Presenter (classe) d'une couleur.
 * Seuls les champs `@Expose` sont sérialisés — aucune fuite de champ interne.
 */
export class ColorPresenter {
  @Expose()
  id!: number

  @Expose()
  name!: string

  @Expose()
  hexCode!: string
}
