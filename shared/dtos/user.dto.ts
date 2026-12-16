/** Contrat de données d'un utilisateur (indépendant de TypeORM). */
export interface UserDto {
  id: number
  username: string
  email: string
}
