import cors from 'cors'
import express, { type Express } from 'express'
import type { AppConfig } from './config/env.js'
import healthRouter from './routes/health.js'
import categoriesRouter from './routes/categories.js'
import brandsRouter from './routes/brands.js'
import colorsRouter from './routes/colors.js'
import clothesRouter from './routes/clothes.js'
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js'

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

  app.use('/api/health', healthRouter)
  app.use('/api/categories', categoriesRouter)
  app.use('/api/brands', brandsRouter)
  app.use('/api/colors', colorsRouter)
  app.use('/api/clothes', clothesRouter)

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
