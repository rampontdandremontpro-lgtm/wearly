import { In } from 'typeorm'
import { requireDataSource } from '../config/data-source'
import { Color } from '../entities/Color'
import type { Color as ColorDTO } from '../../../shared/types/index'

function toDTO(color: Color): ColorDTO {
  return { id: color.id, name: color.name, hexCode: color.hexCode }
}

/** Retourne toutes les couleurs, triées par nom. */
export async function findAll(): Promise<ColorDTO[]> {
  const colors = await requireDataSource().getRepository(Color).find({ order: { name: 'ASC' } })
  return colors.map(toDTO)
}

/**
 * Retourne, parmi les identifiants fournis, ceux qui existent en base.
 * Utilise l'opérateur `In` du QueryBuilder/Repository de TypeORM.
 */
export async function findExisting(ids: number[]): Promise<number[]> {
  if (ids.length === 0) return []
  const colors = await requireDataSource().getRepository(Color).find({ where: { id: In(ids) } })
  return colors.map((color) => color.id)
}
