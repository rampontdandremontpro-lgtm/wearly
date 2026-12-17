import cors from 'cors'
import express, { type Express } from 'express'
import type { AppConfig } from './config/env'
import { createHealthRouter } from './routes/health'
import categoriesRouter from './routes/categories'
import brandsRouter from './routes/brands'
import colorsRouter from './routes/colors'
import clothesRouter from './routes/clothes'
import outfitsRouter from './routes/outfits.routes'
import avatarRouter from './routes/avatar.routes'
import { errorHandler, notFoundHandler } from './middlewares/errorHandler'

/**
 * Construit l'application Express.
 * L'ordre des middlewares est important :
 *  1. CORS (autorise le frontend) ;
 *  2. parseur JSON ;
 *  3. routes ;
 *  4. gestion 404 ;
 *  5. gestionnaire d'erreurs central (en dernier).
 */
export function createApp(config: AppConfig): Express {
  const app = express()

  app.use(cors({ origin: config.corsOrigin }))
  app.use(express.json())

  app.use('/api/health', createHealthRouter(config.db.name, config.exposeDbName))
  app.use('/api/categories', categoriesRouter)
  app.use('/api/brands', brandsRouter)
  app.use('/api/colors', colorsRouter)
  app.use('/api/clothes', clothesRouter)
  app.use('/api/outfits', outfitsRouter)
  app.use('/api/avatar', avatarRouter)

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
