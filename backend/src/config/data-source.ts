import 'reflect-metadata'
import { DataSource } from 'typeorm'
import { loadConfig } from './env'
import { AppError } from '../middlewares/AppError'
import { User } from '../entities/User'
import { Category } from '../entities/Category'
import { Brand } from '../entities/Brand'
import { Color } from '../entities/Color'
import { Clothing } from '../entities/Clothing'
import { ClothingColor } from '../entities/ClothingColor'
import { Outfit } from '../entities/Outfit'
import { OutfitClothing } from '../entities/OutfitClothing'
import { Avatar } from '../entities/Avatar'
import { BodyMeasurement } from '../entities/BodyMeasurement'

const { db } = loadConfig()

/**
 * Source de données TypeORM (pattern Data Mapper).
 *
 * - `type: "mariadb"` utilise mysql2 comme pilote.
 * - `synchronize: false` : TypeORM ne modifie **jamais** le schéma existant.
 * - `dropSchema: false` et `migrationsRun: false` : aucune migration automatique,
 *   aucun DROP. Le schéma réel est géré par `database/schema.sql`.
 */
export const AppDataSource = new DataSource({
  type: 'mariadb',
  host: db.host,
  port: db.port,
  username: db.user,
  password: db.password,
  database: db.name,
  entities: [User, Category, Brand, Color, Clothing, ClothingColor, Outfit, OutfitClothing, Avatar, BodyMeasurement],
  synchronize: false,
  dropSchema: false,
  migrationsRun: false,
})

/**
 * Retourne le DataSource s'il est initialisé, sinon lève une erreur 503.
 * Permet aux repositories de répondre « base indisponible » proprement lorsque
 * la connexion n'a pas (encore) pu être établie.
 */
export function requireDataSource(): DataSource {
  if (!AppDataSource.isInitialized) {
    throw new AppError(503, 'DATABASE_UNAVAILABLE', 'Base de données indisponible')
  }
  return AppDataSource
}
