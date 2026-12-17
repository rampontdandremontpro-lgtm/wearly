import 'dotenv/config'

/** Configuration de connexion à la base de données. */
export interface DbConfig {
  host: string
  port: number
  user: string
  password: string
  name: string
}

/** Configuration globale de l'application. */
export interface AppConfig {
  port: number
  corsOrigin: string
  db: DbConfig
  /** Expose le nom de la base dans `/api/health` (environnement de test uniquement). */
  exposeDbName: boolean
}

let cached: AppConfig | null = null

/**
 * Charge et valide la configuration depuis les variables d'environnement.
 *
 * Les variables de connexion à la base sont **obligatoires** : aucune valeur
 * de repli (type `root` / mot de passe vide) n'est autorisée. Si une variable
 * manque, l'application refuse de démarrer avec un message explicite.
 */
export function loadConfig(): AppConfig {
  if (cached) return cached

  const required: string[] = []
  for (const key of ['DB_HOST', 'DB_PORT', 'DB_USER', 'DB_PASSWORD', 'DB_NAME']) {
    const value = process.env[key]
    if (value === undefined || value.trim() === '') required.push(key)
  }
  if (required.length > 0) {
    throw new Error(
      `Variables d'environnement manquantes : ${required.join(', ')}. ` +
        'Copier backend/.env.example vers backend/.env et renseigner les valeurs.',
    )
  }

  const dbPort = Number(process.env.DB_PORT)
  if (!Number.isInteger(dbPort) || dbPort <= 0) {
    throw new Error('DB_PORT doit être un entier positif.')
  }

  cached = {
    port: Number(process.env.PORT ?? 3000),
    corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
    // Diagnostic réservé aux tests : `EXPOSE_DB_NAME=1` ajoute le champ `database`
    // à `/api/health` pour permettre aux scripts de vérifier la base réellement connectée.
    exposeDbName: process.env.EXPOSE_DB_NAME === '1' || process.env.EXPOSE_DB_NAME === 'true',
    db: {
      host: process.env.DB_HOST as string,
      port: dbPort,
      user: process.env.DB_USER as string,
      password: process.env.DB_PASSWORD as string,
      name: process.env.DB_NAME as string,
    },
  }
  return cached
}
