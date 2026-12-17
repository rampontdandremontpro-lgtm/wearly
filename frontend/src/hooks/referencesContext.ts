import { createContext, useContext } from 'react'
import type { BrandPresenter, CategoryPresenter, ColorPresenter } from '../types'

export interface References {
  categories: CategoryPresenter[]
  brands: BrandPresenter[]
  colors: ColorPresenter[]
  loading: boolean
  error: string | null
  reload: () => void
}

export const ReferencesContext = createContext<References>({
  categories: [],
  brands: [],
  colors: [],
  loading: true,
  error: null,
  reload: () => {},
})

/** Accède aux référentiels partagés (catégories, marques, couleurs). */
export function useReferences(): References {
  return useContext(ReferencesContext)
}
