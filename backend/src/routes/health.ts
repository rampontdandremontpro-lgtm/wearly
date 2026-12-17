import { Router } from 'express'
import { AppDataSource } from '../config/data-source'

/**
 * Construit le routeur de santé.
 *
 * GET /api/health — vérifie que l'API est démarrée et que la base répond.
 *  - 200 OK                   : la base répond (`SELECT 1` via le DataSource).
 *  - 503 Service Unavailable  : base non initialisée ou indisponible.
 *
 * Le champ `database` n'est ajouté que lorsque `exposeDbName` est vrai (variable
 * `EXPOSE_DB_NAME=1`, réservée à l'environnement de test). Sa valeur provient de
 * `SELECT DATABASE()` (base réellement connectée), pas de la simple configuration.
 */
export function createHealthRouter(exposeDbName: boolean): Router {
  const router = Router()

  router.get('/', async (_req, res) => {
    try {
      if (!AppDataSource.isInitialized) {
        res.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Base de données indisponible' } })
        return
      }
      await AppDataSource.query('SELECT 1')
      const body: Record<string, string> = { status: 'ok', message: 'API et base de données opérationnelles' }
      if (exposeDbName) {
        // Confirme la base réellement connectée (pas seulement la config) via SELECT DATABASE().
        const rows = (await AppDataSource.query('SELECT DATABASE() AS db')) as Array<{ db: string | null }>
        body.database = rows[0]?.db ?? 'unknown'
      }
      res.json(body)
    } catch (err) {
      console.error('Échec de la connexion MySQL :', err)
      res.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Base de données indisponible' } })
    }
  })

  return router
}
