import { useEffect, useReducer, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import type { CreateOutfitInput, OutfitPresenter, UpdateOutfitInput } from '../types'
import { useClothes } from '../hooks/useClothes'
import { useToast } from '../components/ui/toastContext'
import { getOutfit, createOutfit, updateOutfit } from '../api/outfits.api'
import { OutfitForm } from '../components/outfits/OutfitForm'
import { Loading } from '../components/ui/Loading'
import { ErrorMessage } from '../components/ui/ErrorMessage'

interface LoadState {
  initial?: OutfitPresenter
  loading: boolean
  error: string | null
}

type LoadAction =
  | { type: 'start' }
  | { type: 'success'; outfit: OutfitPresenter }
  | { type: 'failure'; error: string }

function loadReducer(_state: LoadState, action: LoadAction): LoadState {
  switch (action.type) {
    case 'start':
      return { initial: undefined, loading: true, error: null }
    case 'success':
      return { initial: action.outfit, loading: false, error: null }
    case 'failure':
      return { initial: undefined, loading: false, error: action.error }
  }
}

export function OutfitFormPage() {
  const { id } = useParams()
  const editingId = id ? Number(id) : undefined
  const navigate = useNavigate()
  const { notify } = useToast()
  const { clothes, loading: clothesLoading, error: clothesError } = useClothes()

  const [loadState, dispatch] = useReducer(loadReducer, {
    initial: undefined,
    loading: Boolean(editingId),
    error: null,
  })
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  useEffect(() => {
    if (editingId === undefined) return
    let cancelled = false
    dispatch({ type: 'start' })
    getOutfit(editingId)
      .then((outfit) => {
        if (!cancelled) dispatch({ type: 'success', outfit })
      })
      .catch((e: unknown) => {
        if (!cancelled) dispatch({ type: 'failure', error: e instanceof Error ? e.message : 'Erreur inconnue' })
      })
    return () => {
      cancelled = true
    }
  }, [editingId])

  async function handleSubmit(input: CreateOutfitInput | UpdateOutfitInput) {
    setSubmitting(true)
    setSubmitError(null)
    try {
      if (editingId !== undefined) {
        await updateOutfit(editingId, input as UpdateOutfitInput)
        notify('Tenue modifiée.')
        navigate(`/tenues/vue/${editingId}`)
      } else {
        const created = await createOutfit(input as CreateOutfitInput)
        notify('Tenue enregistrée.')
        navigate(`/tenues/vue/${created.id}`)
      }
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : 'Erreur inconnue')
      setSubmitting(false)
    }
  }

  if (clothesLoading || loadState.loading) return <Loading />
  if (clothesError || loadState.error) return <ErrorMessage message={clothesError ?? loadState.error ?? 'Erreur inconnue'} />

  return (
    <OutfitForm
      initial={loadState.initial}
      clothes={clothes}
      submitting={submitting}
      submitError={submitError}
      onSubmit={handleSubmit}
      onCancel={() => navigate('/tenues')}
    />
  )
}
