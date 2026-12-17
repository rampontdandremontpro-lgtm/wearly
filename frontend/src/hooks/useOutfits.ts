import { useCallback, useEffect, useReducer } from 'react'
import type { OutfitPresenter } from '../types'
import { getOutfits } from '../api/outfits.api'

interface OutfitsState {
  outfits: OutfitPresenter[]
  loading: boolean
  error: string | null
}

type OutfitsAction =
  | { type: 'start' }
  | { type: 'success'; outfits: OutfitPresenter[] }
  | { type: 'failure'; error: string }

const initialState: OutfitsState = { outfits: [], loading: true, error: null }

function reducer(state: OutfitsState, action: OutfitsAction): OutfitsState {
  switch (action.type) {
    case 'start':
      return { ...state, loading: true, error: null }
    case 'success':
      return { outfits: action.outfits, loading: false, error: null }
    case 'failure':
      return { ...state, loading: false, error: action.error }
  }
}

/** Charge la liste des tenues (avec rechargement manuel). */
export function useOutfits() {
  const [state, dispatch] = useReducer(reducer, initialState)
  const [version, setVersion] = useReducer((v: number) => v + 1, 0)
  const reload = useCallback(() => setVersion(), [])

  useEffect(() => {
    let cancelled = false
    dispatch({ type: 'start' })
    getOutfits()
      .then((outfits) => {
        if (!cancelled) dispatch({ type: 'success', outfits })
      })
      .catch((e: unknown) => {
        if (!cancelled) dispatch({ type: 'failure', error: e instanceof Error ? e.message : 'Erreur inconnue' })
      })
    return () => {
      cancelled = true
    }
  }, [version])

  return { outfits: state.outfits, loading: state.loading, error: state.error, reload }
}
