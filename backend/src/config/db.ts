import mysql from 'mysql2/promise'
import { loadConfig } from './env.js'

/**
 * Pool de connexions MySQL (mysql2/promise).
 *
 * Un « pool » réutilise un ensemble de connexions ouvertes à l'avance, ce qui
 * évite d'ouvrir une nouvelle connexion à chaque requête.
 *
 * Les paramètres proviennent exclusivement de la configuration validée au
 * démarrage (`loadConfig`). Aucun identifiant de repli (root / mot de passe
 * vide) n'est utilisé ici.
 */
const { db } = loadConfig()

const pool = mysql.createPool({
  host: db.host,
  port: db.port,
  user: db.user,
  password: db.password,
  database: db.name,
  waitForConnections: true,
  connectionLimit: 10,
})

export default pool
