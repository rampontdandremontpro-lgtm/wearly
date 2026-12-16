import { requireDataSource } from '../config/data-source'
import { Brand } from '../entities/Brand'
import type { BrandPresenter } from '../../../shared'
import { toBrandPresenter } from '../mappers/brand.mapper'

/** Retourne toutes les marques, triées par nom. */
export async function findAll(): Promise<BrandPresenter[]> {
  const brands = await requireDataSource().getRepository(Brand).find({ order: { name: 'ASC' } })
  return brands.map(toBrandPresenter)
}

/** Indique si une marque existe. */
export async function exists(id: number): Promise<boolean> {
  return (await requireDataSource().getRepository(Brand).countBy({ id })) > 0
}
