/** Contrat de données d'une tenue. `createdAt` est une date ISO (string). */
export interface OutfitDto {
  id: number
  userId: number
  name: string
  description: string | null
  createdAt: string
}
