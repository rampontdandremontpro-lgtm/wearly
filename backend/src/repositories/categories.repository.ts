import { requireDataSource } from '../config/data-source'
import { Category } from '../entities/Category'
import type { CategoryPresenter } from '../../../shared'
import { toCategoryPresenter } from '../mappers/category.mapper'

/** Retourne toutes les catégories, triées par nom. */
export async function findAll(): Promise<CategoryPresenter[]> {
  const categories = await requireDataSource().getRepository(Category).find({ order: { name: 'ASC' } })
  return categories.map(toCategoryPresenter)
}

/** Indique si une catégorie existe. */
export async function exists(id: number): Promise<boolean> {
  return (await requireDataSource().getRepository(Category).countBy({ id })) > 0
}
