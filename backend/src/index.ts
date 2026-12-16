import 'reflect-metadata'
import { loadConfig } from './config/env'
import { AppDataSource } from './config/data-source'
import { createApp } from './app'

const config = loadConfig()
const app = createApp(config)

const server = app.listen(config.port, () => {
  console.log(`API Wearly démarrée sur http://localhost:${config.port}`)
})

// Initialise la connexion à la base SANS bloquer le démarrage du serveur :
// l'endpoint /api/health reste disponible (503) même si la base est indisponible.
AppDataSource.initialize()
  .then(() => console.log('Connexion à la base de données établie.'))
  .catch((err: unknown) => console.error('Échec de la connexion à la base de données :', err))

// Fermeture propre : arrête le serveur puis ferme le DataSource.
async function shutdown(signal: string): Promise<void> {
  console.log(`Arrêt (${signal})…`)
  server.close()
  if (AppDataSource.isInitialized) {
    await AppDataSource.destroy()
  }
  process.exit(0)
}

process.on('SIGINT', () => void shutdown('SIGINT'))
process.on('SIGTERM', () => void shutdown('SIGTERM'))
