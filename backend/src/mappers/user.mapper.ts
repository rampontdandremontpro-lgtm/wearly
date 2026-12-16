import type { User } from '../entities/User'
import type { UserPresenter } from '../../../shared'

/** Transforme une entité `User` en `UserPresenter` (sélection explicite des champs). */
export function toUserPresenter(user: User): UserPresenter {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
  }
}
