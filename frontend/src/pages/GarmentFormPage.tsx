import { useEffect, useReducer, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import type { ClothingPresenter, CreateClothingInput, UpdateClothingInput } from '../types'
import { useReferences } from '../hooks/referencesContext'
import { useToast } from '../components/ui/toastContext'
import { getClothing, createClothing, updateClothing } from '../api/clothes.api'
import { GarmentForm } from '../components/dressing/GarmentForm'
import { Loading } from '../components/ui/Loading'
import { ErrorMessage } from '../components/ui/ErrorMessage'

interface LoadState {
  initial?: ClothingPresenter
  loading: boolean
  error: string | null
}

type LoadAction =
  | { type: 'start' }
  | { type: 'success'; data: ClothingPresenter }
  | { type: 'failure'; error: string }

function loadReducer(_state: LoadState, action: LoadAction): LoadState {
  switch (action.type) {
    case 'start':
      return { initial: undefined, loading: true, error: null }
    case 'success':
      return { initial: action.data, loading: false, error: null }
    case 'failure':
      return { initial: undefined, loading: false, error: action.error }
  }
}

export function GarmentFormPage() {
  const { id } = useParams()
  const editingId = id ? Number(id) : undefined
  const navigate = useNavigate()
  const { notify } = useToast()
  const { categories, brands, colors, loading: refsLoading, error: refsError } = useReferences()

  const [loadState, dispatchLoad] = useReducer(loadReducer, {
    initial: undefined,
    loading: Boolean(editingId),
    error: null,
  })
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  useEffect(() => {
    if (editingId === undefined) return
    let cancelled = false
    dispatchLoad({ type: 'start' })
    getClothing(editingId)
      .then((data) => {
        if (!cancelled) dispatchLoad({ type: 'success', data })
      })
      .catch((e: unknown) => {
        if (!cancelled) dispatchLoad({ type: 'failure', error: e instanceof Error ? e.message : 'Erreur inconnue' })
      })
    return () => {
      cancelled = true
    }
  }, [editingId])

  async function handleSubmit(input: CreateClothingInput | UpdateClothingInput) {
    setSubmitting(true)
    setSubmitError(null)
    try {
      if (editingId !== undefined) {
        await updateClothing(editingId, input as UpdateClothingInput)
        notify('Pièce modifiée.')
      } else {
        await createClothing(input as CreateClothingInput)
        notify('Pièce enregistrée.')
      }
      navigate('/dressing')
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : 'Erreur inconnue')
      setSubmitting(false)
    }
  }

  if (refsLoading || loadState.loading) return <Loading />
  if (refsError || loadState.error) return <ErrorMessage message={refsError ?? loadState.error ?? 'Erreur inconnue'} />

  return (
    <GarmentForm
      initial={loadState.initial}
      categories={categories}
      brands={brands}
      colors={colors}
      submitting={submitting}
      submitError={submitError}
      onSubmit={handleSubmit}
      onCancel={() => navigate('/dressing')}
    />
  )
}
