import type { NextFunction, Request, RequestHandler, Response } from 'express'

/**
 * Enveloppe un gestionnaire de route asynchrone pour propager les erreurs
 * rejetées vers le middleware de gestion d'erreurs (`next(err)`).
 *
 * Express 4 ne capture pas automatiquement les rejets de promesses : ce
 * petit utilitaire évite de répéter un try/catch dans chaque contrôleur.
 */
type AsyncHandler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>

export function asyncHandler(handler: AsyncHandler): RequestHandler {
  return (req, res, next) => {
    handler(req, res, next).catch(next)
  }
}
