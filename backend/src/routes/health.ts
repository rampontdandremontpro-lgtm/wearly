import { Router } from 'express'
import pool from '../config/db.js'

const router = Router()

/**
 * GET /api/health
 * Vérifie que l'API est démarrée et que la base de données répond.
 * La requête « SELECT 1 » est le test de connexion MySQL minimal.
 *
 * Réponses :
 *  - 200 OK                   : la base répond.
 *  - 503 Service Unavailable  : la base est indisponible (format d'erreur commun).
 */
router.get('/', async (_req, res) => {
  try {
    await pool.query('SELECT 1')
    res.json({ status: 'ok', message: 'API et base de données opérationnelles' })
  } catch (err) {
    console.error('Échec de la connexion MySQL :', err)
    res.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Base de données indisponible' } })
  }
})

export default router
