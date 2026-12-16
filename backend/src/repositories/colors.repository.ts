import type { RowDataPacket } from 'mysql2'
import pool from '../config/db.js'
import type { Color } from '../../../shared/types/index.js'

interface ColorRow extends RowDataPacket {
  id: number
  name: string
  hex_code: string
}

/** Retourne toutes les couleurs, triées par nom. */
export async function findAll(): Promise<Color[]> {
  const [rows] = await pool.query<ColorRow[]>('SELECT id, name, hex_code FROM colors ORDER BY name')
  return rows.map((row) => ({ id: row.id, name: row.name, hexCode: row.hex_code }))
}

/**
 * Retourne, parmi les identifiants fournis, ceux qui existent en base.
 * Permet de vérifier l'existence d'une liste de couleurs sans N requêtes.
 */
export async function findExisting(ids: number[]): Promise<number[]> {
  if (ids.length === 0) return []
  const placeholders = ids.map(() => '?').join(', ')
  const [rows] = await pool.query<Array<RowDataPacket & { id: number }>>(
    `SELECT id FROM colors WHERE id IN (${placeholders})`,
    ids,
  )
  return rows.map((row) => row.id)
}
