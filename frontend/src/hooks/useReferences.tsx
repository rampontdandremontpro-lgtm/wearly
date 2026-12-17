import { useCallback, useEffect, useReducer, type ReactNode } from 'react'
import type { BrandPresenter, CategoryPresenter, ColorPresenter } from '../types'
import { getBrands, getCategories, getColors } from '../api/references.api'
import { ReferencesContext } from './referencesContext'

interface ReferencesState {
  categories: CategoryPresenter[]
  brands: BrandPresenter[]
  colors: ColorPresenter[]
  loading: boolean
  error: string | null
}

type ReferencesAction =
  | { type: 'start' }
  | { type: 'success'; categories: CategoryPresenter[]; brands: BrandPresenter[]; colors: ColorPresenter[] }
  | { type: 'failure'; error: string }

const initialState: ReferencesState = { categories: [], brands: [], colors: [], loading: true, error: null }

function reducer(state: ReferencesState, action: ReferencesAction): ReferencesState {
  switch (action.type) {
    case 'start':
      return { ...state, loading: true, error: null }
    case 'success':
      return { categories: action.categories, brands: action.brands, colors: action.colors, loading: false, error: null }
    case 'failure':
      return { ...state, loading: false, error: action.error }
  }
}

/** Charge une fois les référentiels (catégories, marques, couleurs) et les partage. */
export function ReferencesProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  const [version, setVersion] = useReducer((v: number) => v + 1, 0)
  const reload = useCallback(() => setVersion(), [])

  useEffect(() => {
    let cancelled = false
    dispatch({ type: 'start' })
    Promise.all([getCategories(), getBrands(), getColors()])
      .then(([categories, brands, colors]) => {
        if (!cancelled) dispatch({ type: 'success', categories, brands, colors })
      })
      .catch((e: unknown) => {
        if (!cancelled) dispatch({ type: 'failure', error: e instanceof Error ? e.message : 'Erreur inconnue' })
      })
    return () => {
      cancelled = true
    }
  }, [version])

  return (
    <ReferencesContext.Provider
      value={{ categories: state.categories, brands: state.brands, colors: state.colors, loading: state.loading, error: state.error, reload }}
    >
      {children}
    </ReferencesContext.Provider>
  )
}
