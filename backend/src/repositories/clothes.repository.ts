import type { RowDataPacket, ResultSetHeader } from 'mysql2'
import type { PoolConnection } from 'mysql2/promise'
import pool from '../config/db.js'
import { DEMO_USER_ID } from '../config/constants.js'
import type { Clothing, ClothingWithColors, Color, CreateClothing, UpdateClothing } from '../../../shared/types/index.js'

/** Ligne brute de la table `clothes` (snake_case, comme en SQL). */
interface ClothingRow extends RowDataPacket {
  id: number
  user_id: number
  category_id: number
  brand_id: number | null
  name: string
  image_url: string
  size: string | null
  is_favorite: number | boolean
}

/** Ligne issue de la jointure `clothing_colors` ↔ `colors`. */
interface ClothingColorRow extends RowDataPacket {
  clothes_id: number
  id: number
  name: string
  hex_code: string
}

/** Résultat d'une suppression : succès ou raison de refus. */
export type RemoveClothingResult =
  | { ok: true }
  | { ok: false; reason: 'not_found' | 'would_empty_outfit' }

const CLOTHING_SELECT = `
  SELECT id, user_id, category_id, brand_id, name, image_url, size, is_favorite
  FROM clothes
`

/** Convertit une ligne SQL (snake_case) en entité `Clothing` (camelCase). */
function mapClothing(row: ClothingRow): Clothing {
  return {
    id: row.id,
    userId: row.user_id,
    categoryId: row.category_id,
    brandId: row.brand_id,
    name: row.name,
    imageUrl: row.image_url,
    size: row.size,
    isFavorite: Boolean(row.is_favorite),
  }
}

/** Récupère les couleurs de plusieurs vêtements en une seule requête. */
async function findColors(clothingIds: number[]): Promise<Map<number, Color[]>> {
  if (clothingIds.length === 0) return new Map()
  const placeholders = clothingIds.map(() => '?').join(', ')
  const [rows] = await pool.query<ClothingColorRow[]>(
    `SELECT cc.clothes_id, c.id, c.name, c.hex_code
     FROM clothing_colors cc
     JOIN colors c ON c.id = cc.color_id
     WHERE cc.clothes_id IN (${placeholders})
     ORDER BY c.name`,
    clothingIds,
  )
  const map = new Map<number, Color[]>()
  for (const row of rows) {
    const list = map.get(row.clothes_id) ?? []
    list.push({ id: row.id, name: row.name, hexCode: row.hex_code })
    map.set(row.clothes_id, list)
  }
  return map
}

/** Insère les associations vêtement ↔ couleurs (une requête multi-lignes). */
async function insertColors(conn: PoolConnection, clothingId: number, colorIds: number[]): Promise<void> {
  const placeholders = colorIds.map(() => '(?, ?)').join(', ')
  const values = colorIds.flatMap((colorId) => [clothingId, colorId])
  await conn.query(`INSERT INTO clothing_colors (clothes_id, color_id) VALUES ${placeholders}`, values)
}

/** Liste les vêtements du compte de démonstration (filtre optionnel par catégorie). */
export async function findAll(categoryId?: number): Promise<ClothingWithColors[]> {
  let sql = `${CLOTHING_SELECT} WHERE user_id = ?`
  const params: unknown[] = [DEMO_USER_ID]
  if (categoryId !== undefined) {
    sql += ' AND category_id = ?'
    params.push(categoryId)
  }
  sql += ' ORDER BY id DESC'

  const [rows] = await pool.query<ClothingRow[]>(sql, params)
  const clothes = rows.map(mapClothing)
  const colorsMap = await findColors(clothes.map((c) => c.id))
  return clothes.map((c) => ({ ...c, colors: colorsMap.get(c.id) ?? [] }))
}

/** Retourne un vêtement (avec ses couleurs) ou `null` s'il n'existe pas. */
export async function findById(id: number): Promise<ClothingWithColors | null> {
  const [rows] = await pool.query<ClothingRow[]>(
    `${CLOTHING_SELECT} WHERE id = ? AND user_id = ? LIMIT 1`,
    [id, DEMO_USER_ID],
  )
  if (rows.length === 0) return null
  const clothing = mapClothing(rows[0])
  const colorsMap = await findColors([clothing.id])
  return { ...clothing, colors: colorsMap.get(clothing.id) ?? [] }
}

/**
 * Crée un vêtement et ses associations de couleurs dans une transaction.
 * Retourne l'identifiant créé.
 */
export async function create(data: CreateClothing, userId: number): Promise<number> {
  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()

    const [result] = await conn.query<ResultSetHeader>(
      `INSERT INTO clothes (user_id, category_id, brand_id, name, image_url, size, is_favorite)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, data.categoryId, data.brandId ?? null, data.name, data.imageUrl, data.size ?? null, data.isFavorite ? 1 : 0],
    )
    const clothingId = result.insertId
    await insertColors(conn, clothingId, data.colorIds)

    await conn.commit()
    return clothingId
  } catch (err) {
    await conn.rollback()
    throw err
  } finally {
    conn.release()
  }
}

/**
 * Modifie un vêtement (champs fournis uniquement) et, si `colorIds` est
 * fourni, remplace ses associations de couleurs. Le tout dans une transaction.
 * Retourne `false` si le vêtement n'existe pas (ou n'appartient pas au compte).
 */
export async function update(id: number, data: UpdateClothing, userId: number): Promise<boolean> {
  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()

    // Verrouille la ligne : garantit l'existence et l'appartenance au compte.
    const [rows] = await conn.query<RowDataPacket[]>(
      'SELECT id FROM clothes WHERE id = ? AND user_id = ? FOR UPDATE',
      [id, userId],
    )
    if (rows.length === 0) {
      await conn.rollback()
      return false
    }

    // Construit la clause SET dynamiquement (seules les valeurs sont paramétrées).
    const sets: string[] = []
    const params: unknown[] = []
    if (data.categoryId !== undefined) {
      sets.push('category_id = ?')
      params.push(data.categoryId)
    }
    if (data.brandId !== undefined) {
      sets.push('brand_id = ?')
      params.push(data.brandId)
    }
    if (data.name !== undefined) {
      sets.push('name = ?')
      params.push(data.name)
    }
    if (data.imageUrl !== undefined) {
      sets.push('image_url = ?')
      params.push(data.imageUrl)
    }
    if (data.size !== undefined) {
      sets.push('size = ?')
      params.push(data.size)
    }
    if (data.isFavorite !== undefined) {
      sets.push('is_favorite = ?')
      params.push(data.isFavorite ? 1 : 0)
    }

    if (sets.length > 0) {
      await conn.query(`UPDATE clothes SET ${sets.join(', ')} WHERE id = ?`, [...params, id])
    }

    // Remplacement des couleurs si la liste est fournie.
    if (data.colorIds !== undefined) {
      await conn.query('DELETE FROM clothing_colors WHERE clothes_id = ?', [id])
      await insertColors(conn, id, data.colorIds)
    }

    await conn.commit()
    return true
  } catch (err) {
    await conn.rollback()
    throw err
  } finally {
    conn.release()
  }
}

/**
 * Supprime un vêtement dans une transaction, en garantissant qu'aucune tenue
 * ne devienne vide :
 *   - `not_found`           : le vêtement n'existe pas (ou mauvais propriétaire) ;
 *   - `would_empty_outfit`  : le vêtement est le seul d'une tenue (conflit 409) ;
 *   - `ok`                  : suppression effectuée.
 *
 * Ordre de verrouillage (cohérent avec les futures opérations sur les tenues) :
 *   1. ligne `clothes` (FOR UPDATE) ;
 *   2. associations `outfit_clothes` concernées (FOR UPDATE).
 */
export async function remove(id: number, userId: number): Promise<RemoveClothingResult> {
  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()

    // 1. Verrouille + vérifie le vêtement.
    const [rows] = await conn.query<RowDataPacket[]>(
      'SELECT id FROM clothes WHERE id = ? AND user_id = ? FOR UPDATE',
      [id, userId],
    )
    if (rows.length === 0) {
      await conn.rollback()
      return { ok: false, reason: 'not_found' }
    }

    // 2. Verrouille les associations tenue ↔ vêtement concernées.
    await conn.query('SELECT outfit_id FROM outfit_clothes WHERE clothes_id = ? FOR UPDATE', [id])

    // 3. Détecte les tenues qui ne contiendraient plus qu'aucun vêtement.
    const [wouldEmpty] = await conn.query<RowDataPacket[]>(
      `SELECT oc.outfit_id
       FROM outfit_clothes oc
       WHERE oc.outfit_id IN (SELECT outfit_id FROM outfit_clothes WHERE clothes_id = ?)
       GROUP BY oc.outfit_id
       HAVING COUNT(*) = 1`,
      [id],
    )
    if (wouldEmpty.length > 0) {
      await conn.rollback()
      return { ok: false, reason: 'would_empty_outfit' }
    }

    // 4. Supprime (les associations sont supprimées en cascade via la FK).
    await conn.query('DELETE FROM clothes WHERE id = ?', [id])
    await conn.commit()
    return { ok: true }
  } catch (err) {
    await conn.rollback()
    throw err
  } finally {
    conn.release()
  }
}
