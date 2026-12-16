import type { AvatarDto } from '../dtos/avatar.dto'

/**
 * Corps d'une création d'avatar.
 * `id`, `userId` et `createdAt` sont contrôlés par le serveur ; `morphology` et
 * `skinColor` sont facultatifs.
 */
export type CreateAvatarInput = Omit<AvatarDto, 'id' | 'userId' | 'createdAt' | 'morphology' | 'skinColor'> & {
  morphology?: AvatarDto['morphology']
  skinColor?: string | null
}

/** Corps d'une modification partielle d'avatar. */
export type UpdateAvatarInput = Partial<CreateAvatarInput>
