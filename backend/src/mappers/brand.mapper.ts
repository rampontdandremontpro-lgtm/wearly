import type { Brand } from '../entities/Brand'
import type { BrandPresenter } from '../../../shared'

/** Transforme une entité `Brand` en `BrandPresenter`. */
export function toBrandPresenter(brand: Brand): BrandPresenter {
  return {
    id: brand.id,
    name: brand.name,
  }
}
