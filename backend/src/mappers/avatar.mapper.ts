import { plainToInstance } from 'class-transformer'
import type { Avatar } from '../entities/Avatar'
import { AvatarPresenter } from '../presenters/avatar.presenter'

/**
 * Transforme une entité `Avatar` en `AvatarPresenter`.
 * La date est convertie en chaîne ISO et `excludeExtraneousValues` garantit
 * qu'aucun champ interne ne fuite.
 *
 * @param avatar  Entité TypeORM.
 * @returns       Instance `AvatarPresenter`.
 */
export function toAvatarPresenter(avatar: Avatar): AvatarPresenter {
  return plainToInstance(
    AvatarPresenter,
    {
      id: avatar.id,
      userId: avatar.userId,
      baseModel: avatar.baseModel,
      morphology: avatar.morphology,
      skinColor: avatar.skinColor,
      createdAt: avatar.createdAt.toISOString(),
    },
    { excludeExtraneousValues: true },
  )
}
