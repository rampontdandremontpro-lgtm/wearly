import type { RowDataPacket } from 'mysql2'
import pool from '../config/db.js'
import type { Category } from '../../../shared/types/index.js'

interface CategoryRow extends RowDataPacket {
  id: number
  name: string
}

/** Retourne toutes les catégories, triées par nom. */
export async function findAll(): Promise<Category[]> {
  const [rows] = await pool.query<CategoryRow[]>('SELECT id, name FROM categories ORDER BY name')
  return rows.map((row) => ({ id: row.id, name: row.name }))
}

/** Indique si une catégorie existe. */
export async function exists(id: number): Promise<boolean> {
  const [rows] = await pool.query<RowDataPacket[]>('SELECT 1 FROM categories WHERE id = ? LIMIT 1', [id])
  return rows.length > 0
}
