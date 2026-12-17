import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { ClothingPresenter } from '../types'
import { useClothes } from '../hooks/useClothes'
import { useReferences } from '../hooks/referencesContext'
import { useToast } from '../components/ui/toastContext'
import { ApiRequestError } from '../api/client'
import { updateClothing, deleteClothing } from '../api/clothes.api'
import { GarmentCard } from '../components/dressing/GarmentCard'
import { Heading } from '../components/ui/Heading'
import { Empty } from '../components/ui/Empty'
import { Loading } from '../components/ui/Loading'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { Icon } from '../components/ui/Icon'
import { field, primary, secondary, textLink } from '../components/ui/classes'

function normalize(value: string): string {
  return value.toLocaleLowerCase('fr').normalize('NFD').replace(/\p{Diacritic}/gu, '')
}

export function DressingPage({ favorites = false }: { favorites?: boolean }) {
  const { notify } = useToast()
  const { categories, brands, colors } = useReferences()

  const [query, setQuery] = useState('')
  const [categoryId, setCategoryId] = useState<number | ''>('')
  const [brandId, setBrandId] = useState<number | ''>('')
  const [colorId, setColorId] = useState<number | ''>('')
  const [confirm, setConfirm] = useState<ClothingPresenter | null>(null)

  const { clothes, loading, error, reload } = useClothes(categoryId === '' ? undefined : categoryId)

  const categoryName = (id: number) => categories.find((c) => c.id === id)?.name ?? 'Pièce'
  const brandName = (id: number | null) => (id == null ? undefined : brands.find((b) => b.id === id)?.name)

  const visible = useMemo(() => {
    const q = normalize(query.trim())
    return clothes.filter(
      (item) =>
        (!favorites || item.isFavorite) &&
        (brandId === '' || item.brandId === brandId) &&
        (colorId === '' || item.colors.some((c) => c.id === colorId)) &&
        (!q || normalize(item.name).includes(q)),
    )
  }, [clothes, favorites, brandId, colorId, query])

  const hasFilter = Boolean(query || categoryId !== '' || brandId !== '' || colorId !== '' || favorites)

  function resetFilters() {
    setQuery('')
    setCategoryId('')
    setBrandId('')
    setColorId('')
  }

  async function toggleFavorite(item: ClothingPresenter) {
    try {
      await updateClothing(item.id, { isFavorite: !item.isFavorite })
      notify(item.isFavorite ? 'Pièce retirée des favoris.' : 'Pièce ajoutée aux favoris.')
      reload()
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Erreur inconnue')
    }
  }

  async function confirmDelete() {
    if (!confirm) return
    const item = confirm
    setConfirm(null)
    try {
      await deleteClothing(item.id)
      notify('Pièce supprimée.')
      reload()
    } catch (e) {
      if (e instanceof ApiRequestError && e.status === 409) {
        notify('Suppression impossible : cette pièce est indispensable à une tenue.')
      } else {
        notify(e instanceof Error ? e.message : 'Erreur inconnue')
      }
    }
  }

  return (
    <div>
      <Heading
        label="La collection"
        title="Mon dressing"
        intro="Toutes tes pièces réunies au même endroit, des essentiels à tes coups de cœur."
        action={
          <Link to="/dressing/nouveau" className={primary}>
            <Icon name="plus" /> Ajouter une pièce
          </Link>
        }
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_auto]">
        <label className="relative block min-w-0">
          <span className="sr-only">Rechercher une pièce</span>
          <Icon name="search" className="absolute top-3 left-3 text-muted" />
          <input type="search" className={`${field} pl-10`} placeholder="Rechercher une pièce…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>

        <label className="min-w-0">
          <span className="sr-only">Catégorie</span>
          <select className={field} value={categoryId} onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : '')}>
            <option value="">Catégorie · Toutes</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>

        <label className="min-w-0">
          <span className="sr-only">Marque</span>
          <select className={field} value={brandId} onChange={(e) => setBrandId(e.target.value ? Number(e.target.value) : '')}>
            <option value="">Marque · Toutes</option>
            {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </label>

        <label className="min-w-0">
          <span className="sr-only">Couleur</span>
          <select className={field} value={colorId} onChange={(e) => setColorId(e.target.value ? Number(e.target.value) : '')}>
            <option value="">Couleur · Toutes</option>
            {colors.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>

        <Link to={favorites ? '/dressing' : '/dressing/favoris'} aria-pressed={favorites} className={favorites ? primary : secondary}>
          <Icon name="heart" filled={favorites} /> Favoris
        </Link>
      </div>

      <div className="mb-3 flex min-h-11 flex-wrap items-center justify-between gap-2">
        <p className="text-muted" aria-live="polite">
          {visible.length} pièce{visible.length === 1 ? '' : 's'}{favorites ? ' en favoris' : ''}
        </p>
        {hasFilter && (
          <button onClick={resetFilters} className={textLink}>
            Réinitialiser les filtres
          </button>
        )}
      </div>

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} retry={reload} />
      ) : visible.length ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {visible.map((item) => (
            <GarmentCard
              key={item.id}
              item={item}
              categoryName={categoryName(item.categoryId)}
              brandName={brandName(item.brandId)}
              onToggleFavorite={() => toggleFavorite(item)}
              onRemove={() => setConfirm(item)}
            />
          ))}
        </div>
      ) : (
        <Empty
          title={clothes.length ? 'Aucune pièce trouvée' : 'Ton dressing est vide'}
          caption={clothes.length ? 'Essaie une autre recherche ou modifie tes filtres.' : 'Ajoute une première pièce pour commencer.'}
          action={
            clothes.length ? (
              <button className={textLink} onClick={resetFilters}>Tout afficher</button>
            ) : (
              <Link to="/dressing/nouveau" className={textLink}>Ajouter une pièce <Icon name="plus" /></Link>
            )
          }
        />
      )}

      {confirm && (
        <ConfirmDialog
          title="Supprimer cette pièce ?"
          description={`« ${confirm.name} » sera retirée du dressing. Si elle est utilisée dans une tenue, la suppression sera refusée.`}
          onCancel={() => setConfirm(null)}
          onConfirm={confirmDelete}
        />
      )}
    </div>
  )
}
