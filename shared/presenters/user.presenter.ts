import type { UserDto } from '../dtos/user.dto'

/** Contrat de sortie d'un utilisateur. */
export type UserPresenter = Pick<UserDto, 'id' | 'username' | 'email'>
