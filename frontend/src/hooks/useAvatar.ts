import { useCallback, useEffect, useReducer } from 'react'
import type { AvatarPresenter, BodyMeasurementPresenter } from '../types'
import { getAvatar, getMeasurements } from '../api/avatar.api'

interface AvatarState {
  avatar: AvatarPresenter | null
  measurements: BodyMeasurementPresenter | null
  loading: boolean
  error: string | null
}

type AvatarAction =
  | { type: 'start' }
  | { type: 'success'; avatar: AvatarPresenter | null; measurements: BodyMeasurementPresenter | null }
  | { type: 'failure'; error: string }

const initialState: AvatarState = { avatar: null, measurements: null, loading: true, error: null }

function reducer(state: AvatarState, action: AvatarAction): AvatarState {
  switch (action.type) {
    case 'start':
      return { ...state, loading: true, error: null }
    case 'success':
      return { avatar: action.avatar, measurements: action.measurements, loading: false, error: null }
    case 'failure':
      return { ...state, loading: false, error: action.error }
  }
}

/**
 * Charge l'avatar et ses mensurations (un 404 = absence, état normal → `null`).
 * Expose `reload` (réessayer en cas d'erreur) et `setData` (mettre à jour les données
 * après un enregistrement, sans refaire de requête).
 */
export function useAvatar() {
  const [state, dispatch] = useReducer(reducer, initialState)
  const [version, setVersion] = useReducer((v: number) => v + 1, 0)
  const reload = useCallback(() => setVersion(), [])

  const setData = useCallback((avatar: AvatarPresenter | null, measurements: BodyMeasurementPresenter | null) => {
    dispatch({ type: 'success', avatar, measurements })
  }, [])

  useEffect(() => {
    let cancelled = false
    dispatch({ type: 'start' })
    Promise.all([getAvatar(), getMeasurements()])
      .then(([avatar, measurements]) => {
        if (!cancelled) dispatch({ type: 'success', avatar, measurements })
      })
      .catch((e: unknown) => {
        if (!cancelled) dispatch({ type: 'failure', error: e instanceof Error ? e.message : 'Erreur inconnue' })
      })
    return () => {
      cancelled = true
    }
  }, [version])

  return {
    avatar: state.avatar,
    measurements: state.measurements,
    loading: state.loading,
    error: state.error,
    reload,
    setData,
  }
}
