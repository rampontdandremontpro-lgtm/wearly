import type { OutfitDto } from '../dtos/outfit.dto'

/**
 * Corps d'une création de tenue.
 * `id`, `userId` et `createdAt` sont contrôlés par le serveur ; `description` est
 * facultative ; `clothingIds` liste les vêtements qui composent la tenue.
 */
export type CreateOutfitInput = Omit<OutfitDto, 'id' | 'userId' | 'createdAt' | 'description'> & {
  description?: string | null
  clothingIds: number[]
}

/** Corps d'une modification partielle de tenue. */
export type UpdateOutfitInput = Partial<CreateOutfitInput>
