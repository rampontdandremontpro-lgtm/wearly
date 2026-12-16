import { In } from 'typeorm'
import { requireDataSource } from '../config/data-source'
import { Color } from '../entities/Color'
import type { ColorPresenter } from '../../../shared'
import { toColorPresenter } from '../mappers/color.mapper'

/** Retourne toutes les couleurs, triées par nom. */
export async function findAll(): Promise<ColorPresenter[]> {
  const colors = await requireDataSource().getRepository(Color).find({ order: { name: 'ASC' } })
  return colors.map(toColorPresenter)
}

/** Retourne, parmi les identifiants fournis, ceux qui existent en base. */
export async function findExisting(ids: number[]): Promise<number[]> {
  if (ids.length === 0) return []
  const colors = await requireDataSource().getRepository(Color).find({ where: { id: In(ids) } })
  return colors.map((color) => color.id)
}
