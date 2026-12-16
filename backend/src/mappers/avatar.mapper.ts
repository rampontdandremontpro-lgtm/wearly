import type { Avatar } from '../entities/Avatar'
import type { AvatarPresenter } from '../../../shared'

/** Transforme une entité `Avatar` en `AvatarPresenter`. La date devient une chaîne ISO. */
export function toAvatarPresenter(avatar: Avatar): AvatarPresenter {
  return {
    id: avatar.id,
    userId: avatar.userId,
    baseModel: avatar.baseModel,
    morphology: avatar.morphology,
    skinColor: avatar.skinColor,
    createdAt: avatar.createdAt.toISOString(),
  }
}
