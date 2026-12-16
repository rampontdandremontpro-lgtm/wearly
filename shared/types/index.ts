/** Format d'erreur commun renvoyé par l'API. */
export interface ApiError {
  error: {
    code: string
    message: string
    details?: Record<string, string>
  }
}
