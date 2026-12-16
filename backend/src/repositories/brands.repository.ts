import { requireDataSource } from '../config/data-source'
import { Brand } from '../entities/Brand'
import type { Brand as BrandDTO } from '../../../shared/types/index'

function toDTO(brand: Brand): BrandDTO {
  return { id: brand.id, name: brand.name }
}

/** Retourne toutes les marques, triées par nom. */
export async function findAll(): Promise<BrandDTO[]> {
  const brands = await requireDataSource().getRepository(Brand).find({ order: { name: 'ASC' } })
  return brands.map(toDTO)
}

/** Indique si une marque existe. */
export async function exists(id: number): Promise<boolean> {
  return (await requireDataSource().getRepository(Brand).countBy({ id })) > 0
}
