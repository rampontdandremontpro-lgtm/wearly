import type { NextFunction, Request, Response } from 'express'
import { AppError } from './AppError'

/** Codes d'erreur réseau/MySQL indiquant une base de données indisponible. */
const DB_UNAVAILABLE_CODES = new Set([
  'ECONNREFUSED',
  'ETIMEDOUT',
  'ENOTFOUND',
  'EAI_AGAIN',
  'PROTOCOL_CONNECTION_LOST',
  'PROTOCOL_SEQUENCE_TIMEOUT',
])

function isDatabaseUnavailable(err: unknown): boolean {
  if (!(err instanceof Error)) return false
  const code = (err as Error & { code?: unknown }).code
  if (typeof code === 'string' && DB_UNAVAILABLE_CODES.has(code)) return true
  // Erreurs TypeORM lorsque le DataSource n'est pas (encore) connecté.
  return /not (yet )?(initialized|established)|connection .* not found|cannot execute operation/i.test(err.message)
}

/** Réponse 404 uniforme pour toute route inconnue. */
export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Ressource introuvable' } })
}

/**
 * Gestionnaire d'erreurs central.
 *
 * - `AppError` → statut/code/message/détails fournis.
 * - Erreur de parsing JSON (body-parser) → 400.
 * - Base de données indisponible → 503.
 * - Autre erreur → 500 avec un message générique (aucun détail interne,
 *   aucune requête SQL ni identifiant n'est exposé au client).
 */
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    res.status(err.status).json({
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    })
    return
  }

  const parseError = err as { type?: string } | null
  if (parseError && parseError.type === 'entity.parse.failed') {
    res.status(400).json({ error: { code: 'BAD_REQUEST', message: 'Corps de requête JSON invalide' } })
    return
  }

  if (isDatabaseUnavailable(err)) {
    res.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Base de données indisponible' } })
    return
  }

  console.error('Erreur interne non gérée :', err)
  res.status(500).json({ error: { code: 'INTERNAL_SERVER_ERROR', message: 'Erreur interne du serveur' } })
}
