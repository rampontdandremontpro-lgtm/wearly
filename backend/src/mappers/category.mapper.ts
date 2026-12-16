import type { Category } from '../entities/Category'
import type { CategoryPresenter } from '../../../shared'

/** Transforme une entité `Category` en `CategoryPresenter`. */
export function toCategoryPresenter(category: Category): CategoryPresenter {
  return {
    id: category.id,
    name: category.name,
  }
}
