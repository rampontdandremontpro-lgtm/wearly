import mysql from 'mysql2/promise'

/**
 * Pool de connexions MySQL (mysql2/promise).
 *
 * Un « pool » réutilise un ensemble de connexions ouvertes à l'avance,
 * ce qui évite d'ouvrir une nouvelle connexion à chaque requête.
 *
 * Les paramètres proviennent des variables d'environnement (fichier `.env`),
 * avec des valeurs par défaut adaptées à un serveur MySQL local (XAMPP).
 */
const pool = mysql.createPool({
  host: process.env.DB_HOST ?? '127.0.0.1',
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER ?? 'root',
  password: process.env.DB_PASSWORD ?? '',
  database: process.env.DB_NAME ?? 'wearly',
  waitForConnections: true,
  connectionLimit: 10,
})

export default pool
