import type { BrandDto } from '../dtos/brand.dto'

/** Contrat de sortie d'une marque. */
export type BrandPresenter = Pick<BrandDto, 'id' | 'name'>
