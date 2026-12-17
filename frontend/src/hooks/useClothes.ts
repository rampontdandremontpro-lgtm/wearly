import { useCallback, useEffect, useReducer, useState } from 'react'
import type { ClothingPresenter } from '../types'
import { getClothes } from '../api/clothes.api'

interface ClothesState {
  clothes: ClothingPresenter[]
  loading: boolean
  error: string | null
}

type ClothesAction =
  | { type: 'start' }
  | { type: 'success'; clothes: ClothingPresenter[] }
  | { type: 'failure'; error: string }

const initialState: ClothesState = { clothes: [], loading: true, error: null }

function reducer(state: ClothesState, action: ClothesAction): ClothesState {
  switch (action.type) {
    case 'start':
      return { ...state, loading: true, error: null }
    case 'success':
      return { clothes: action.clothes, loading: false, error: null }
    case 'failure':
      return { ...state, loading: false, error: action.error }
  }
}

/** Charge la liste des vêtements (filtre serveur optionnel par catégorie). */
export function useClothes(categoryId?: number) {
  const [state, dispatch] = useReducer(reducer, initialState)
  const [version, setVersion] = useState(0)

  const reload = useCallback(() => setVersion((v) => v + 1), [])

  useEffect(() => {
    let cancelled = false
    dispatch({ type: 'start' })
    getClothes(categoryId)
      .then((data) => {
        if (!cancelled) dispatch({ type: 'success', clothes: data })
      })
      .catch((e: unknown) => {
        if (!cancelled) dispatch({ type: 'failure', error: e instanceof Error ? e.message : 'Erreur inconnue' })
      })
    return () => {
      cancelled = true
    }
  }, [categoryId, version])

  return { clothes: state.clothes, loading: state.loading, error: state.error, reload }
}
