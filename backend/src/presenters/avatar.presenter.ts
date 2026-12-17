import { Expose } from 'class-transformer'

/**
 * Presenter (classe) d'un avatar.
 * Compatible avec le contrat partagé `AvatarPresenter` (`shared/`).
 * `excludeExtraneousValues` (appliqué dans le mapper) garantit qu'aucun champ
 * interne de l'entité TypeORM ne fuite dans la réponse HTTP.
 */
export class AvatarPresenter {
  @Expose()
  id!: number

  @Expose()
  userId!: number

  @Expose()
  baseModel!: 'female' | 'male'

  @Expose()
  morphology!: 'A' | 'V' | 'H' | 'X' | 'O' | null

  @Expose()
  skinColor!: string | null

  @Expose()
  createdAt!: string
}
