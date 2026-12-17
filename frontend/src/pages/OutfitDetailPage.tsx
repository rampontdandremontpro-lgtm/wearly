import { useEffect, useReducer, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import type { OutfitPresenter } from '../types'
import { useReferences } from '../hooks/referencesContext'
import { useToast } from '../components/ui/toastContext'
import { getOutfit, deleteOutfit } from '../api/outfits.api'
import { Composition } from '../components/outfits/Composition'
import { OutfitDescription } from '../components/outfits/OutfitDescription'
import { Heading } from '../components/ui/Heading'
import { Empty } from '../components/ui/Empty'
import { Loading } from '../components/ui/Loading'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { Photo } from '../components/ui/Photo'
import { Icon } from '../components/ui/Icon'
import { primary, secondary, textLink } from '../components/ui/classes'

interface LoadState {
  outfit?: OutfitPresenter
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
      return { outfit: undefined, loading: true, error: null }
    case 'success':
      return { outfit: action.outfit, loading: false, error: null }
    case 'failure':
      return { outfit: undefined, loading: false, error: action.error }
  }
}

export function OutfitDetailPage() {
  const { id } = useParams()
  const outfitId = id ? Number(id) : undefined
  const navigate = useNavigate()
  const { notify } = useToast()
  const { brands, categories } = useReferences()
  const [state, dispatch] = useReducer(loadReducer, { outfit: undefined, loading: true, error: null })
  const [confirm, setConfirm] = useState(false)

  useEffect(() => {
    if (outfitId === undefined) return
    let cancelled = false
    dispatch({ type: 'start' })
    getOutfit(outfitId)
      .then((outfit) => {
        if (!cancelled) dispatch({ type: 'success', outfit })
      })
      .catch((e: unknown) => {
        if (!cancelled) dispatch({ type: 'failure', error: e instanceof Error ? e.message : 'Erreur inconnue' })
      })
    return () => {
      cancelled = true
    }
  }, [outfitId])

  async function handleDelete() {
    if (outfitId === undefined) return
    setConfirm(false)
    try {
      await deleteOutfit(outfitId)
      notify('Tenue supprimée.')
      navigate('/tenues')
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Erreur inconnue')
    }
  }

  const brandName = (id: number | null) => (id == null ? undefined : brands.find((b) => b.id === id)?.name)
  const categoryName = (id: number) => categories.find((c) => c.id === id)?.name ?? 'Pièce'

  if (state.loading) return <Loading />
  if (state.error) return <ErrorMessage message={state.error} />

  const outfit = state.outfit
  if (!outfit) return <ErrorMessage message="Tenue introuvable." />

  return (
    <div>
      <Link to="/tenues" className={`${textLink} mb-2`}>
        <Icon name="back" /> Mes tenues
      </Link>
      <Heading
        label="Le lookbook"
        title={outfit.name}
        intro="Une tenue composée à partir de ton dressing."
        action={
          <div className="flex flex-wrap gap-2">
            <Link to={`/tenues/${outfit.id}`} className={primary}>
              <Icon name="edit" /> Modifier
            </Link>
            <button className={secondary} onClick={() => setConfirm(true)}>
              <Icon name="trash" /> Supprimer
            </button>
          </div>
        }
      />

      {outfit.description && <OutfitDescription description={outfit.description} />}

      <div className="grid gap-6 md:grid-cols-[1.2fr_1fr]">
        <div className="aspect-[1.3] overflow-hidden border border-beige">
          <Composition clothes={outfit.clothes} title={outfit.name} />
        </div>

        <section>
          <h2 className="mb-4 font-serif text-3xl">Les pièces de cette tenue</h2>
          {outfit.clothes.length ? (
            <div className="grid gap-2">
              {outfit.clothes.map((item) => (
                <Link key={item.id} className="flex min-h-16 items-center gap-3 border border-beige bg-paper p-2 hover:bg-linen" to={`/dressing/${item.id}`}>
                  <div className="size-14 shrink-0">
                    <Photo src={item.imageUrl} alt={item.name} />
                  </div>
                  <span className="min-w-0 flex-1 break-words">
                    {item.name}
                    <span className="block text-muted">
                      {[brandName(item.brandId) || categoryName(item.categoryId), item.size].filter(Boolean).join(' · ')}
                    </span>
                  </span>
                  <Icon name="arrow" className="text-wine" />
                </Link>
              ))}
            </div>
          ) : (
            <Empty title="Aucune pièce" caption="Modifie la tenue pour ajouter des pièces du dressing." />
          )}
        </section>
      </div>

      {confirm && (
        <ConfirmDialog
          title="Supprimer cette tenue ?"
          description={`« ${outfit.name} » sera retirée de ton lookbook. Les pièces resteront dans ton dressing.`}
          onCancel={() => setConfirm(false)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  )
}
