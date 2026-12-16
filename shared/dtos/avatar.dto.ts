/** Modèle de base de l'avatar. */
export type AvatarBaseModel = 'female' | 'male'

/** Types de morphologie reconnus. */
export type Morphology = 'A' | 'V' | 'H' | 'X' | 'O'

/** Contrat de données d'un avatar. `createdAt` est une date ISO (string). */
export interface AvatarDto {
  id: number
  userId: number
  baseModel: AvatarBaseModel
  morphology: Morphology | null
  skinColor: string | null
  createdAt: string
}
