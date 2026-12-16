import { requireDataSource } from '../config/data-source'
import { Category } from '../entities/Category'
import type { Category as CategoryDTO } from '../../../shared/types/index'

function toDTO(category: Category): CategoryDTO {
  return { id: category.id, name: category.name }
}

/** Retourne toutes les catégories, triées par nom. */
export async function findAll(): Promise<CategoryDTO[]> {
  const categories = await requireDataSource().getRepository(Category).find({ order: { name: 'ASC' } })
  return categories.map(toDTO)
}

/** Indique si une catégorie existe. */
export async function exists(id: number): Promise<boolean> {
  return (await requireDataSource().getRepository(Category).countBy({ id })) > 0
}
