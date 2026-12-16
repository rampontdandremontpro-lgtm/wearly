import type { CategoryDto } from '../dtos/category.dto'

/** Contrat de sortie d'une catégorie. */
export type CategoryPresenter = Pick<CategoryDto, 'id' | 'name'>
