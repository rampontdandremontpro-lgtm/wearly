import type { RowDataPacket } from 'mysql2'
import pool from '../config/db.js'
import type { Brand } from '../../../shared/types/index.js'

interface BrandRow extends RowDataPacket {
  id: number
  name: string
}

/** Retourne toutes les marques, triées par nom. */
export async function findAll(): Promise<Brand[]> {
  const [rows] = await pool.query<BrandRow[]>('SELECT id, name FROM brands ORDER BY name')
  return rows.map((row) => ({ id: row.id, name: row.name }))
}

/** Indique si une marque existe. */
export async function exists(id: number): Promise<boolean> {
  const [rows] = await pool.query<RowDataPacket[]>('SELECT 1 FROM brands WHERE id = ? LIMIT 1', [id])
  return rows.length > 0
}
