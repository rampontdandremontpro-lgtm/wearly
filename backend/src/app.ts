import cors from 'cors'
import express from 'express'
import healthRouter from './routes/health.js'

const app = express()

// CORS : autorise le frontend local (http://localhost:5173) à appeler l'API.
app.use(
  cors({
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
  }),
)

// Parse le corps des requêtes au format JSON.
app.use(express.json())

// Routes de l'API.
app.use('/api/health', healthRouter)

export default app
