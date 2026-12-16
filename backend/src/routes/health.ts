import { Router } from 'express'
import { AppDataSource } from '../config/data-source'

const router = Router()

/**
 * GET /api/health
 * Vérifie que l'API est démarrée et que la base de données répond.
 *
 * Réponses :
 *  - 200 OK                   : la base répond (SELECT 1 via le DataSource).
 *  - 503 Service Unavailable  : base non initialisée ou indisponible.
 */
router.get('/', async (_req, res) => {
  try {
    if (!AppDataSource.isInitialized) {
      res.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Base de données indisponible' } })
      return
    }
    await AppDataSource.query('SELECT 1')
    res.json({ status: 'ok', message: 'API et base de données opérationnelles' })
  } catch (err) {
    console.error('Échec de la connexion MySQL :', err)
    res.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Base de données indisponible' } })
  }
})

export default router
