import type { AvatarDto } from '../dtos/avatar.dto'

/** Contrat de sortie d'un avatar. */
export type AvatarPresenter = Pick<AvatarDto, 'id' | 'userId' | 'baseModel' | 'morphology' | 'skinColor' | 'createdAt'>
