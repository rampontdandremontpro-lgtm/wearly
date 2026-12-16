/**
 * Erreur applicative avec statut HTTP et code normalisé.
 *
 * Elle est interceptée par `errorHandler` (middlewares) et transformée en
 * réponse JSON au format commun : `{ error: { code, message, details? } }`.
 */
export class AppError extends Error {
  readonly status: number
  readonly code: string
  readonly details?: Record<string, string>

  constructor(status: number, code: string, message: string, details?: Record<string, string>) {
    super(message)
    this.name = 'AppError'
    this.status = status
    this.code = code
    this.details = details
  }
}

/** 400 — requête mal formée. */
export function badRequest(message: string, details?: Record<string, string>): AppError {
  return new AppError(400, 'BAD_REQUEST', message, details)
}

/** 404 — ressource inexistante. */
export function notFound(message = 'Ressource introuvable'): AppError {
  return new AppError(404, 'NOT_FOUND', message)
}

/** 409 — conflit métier. */
export function conflict(message: string): AppError {
  return new AppError(409, 'CONFLICT', message)
}

/** 422 — données invalides (références inexistantes, doublons…). */
export function unprocessable(message: string, details?: Record<string, string>): AppError {
  return new AppError(422, 'VALIDATION_ERROR', message, details)
}
