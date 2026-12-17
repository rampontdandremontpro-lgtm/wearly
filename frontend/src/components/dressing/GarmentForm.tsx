import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import type { BrandPresenter, CategoryPresenter, ClothingPresenter, ColorPresenter, CreateClothingInput, UpdateClothingInput } from '../../types'
import { Icon } from '../ui/Icon'
import { Photo } from '../ui/Photo'
import { Label } from '../ui/Label'
import { Heading } from '../ui/Heading'
import { field, primary, secondary, textLink } from '../ui/classes'

const ALLOWED_IMAGE_EXTENSIONS = /\.(jpe?g|png|gif|webp)$/i

function isValidImageUrl(value: string): boolean {
  const url = value.trim()
  if (!url) return false
  if (url.startsWith('data:image/')) return true
  return ALLOWED_IMAGE_EXTENSIONS.test(url.split(/[?#]/)[0])
}

/** Construit un `UpdateClothingInput` ne contenant que les champs réellement modifiés. */
function buildUpdateInput(initial: ClothingPresenter, form: {
  name: string
  categoryId: number
  size: string
  brandId: number | null
  colorIds: number[]
  imageUrl: string
}): UpdateClothingInput {
  const input: UpdateClothingInput = {}

  if (form.name !== initial.name) input.name = form.name
  if (form.categoryId !== initial.categoryId) input.categoryId = form.categoryId
  if (form.imageUrl !== initial.imageUrl) input.imageUrl = form.imageUrl

  const initialColorIds = initial.colors.map((c) => c.id).slice().sort()
  const newColorIds = form.colorIds.slice().sort()
  if (newColorIds.join(',') !== initialColorIds.join(',')) input.colorIds = form.colorIds

  if (form.size !== (initial.size ?? '')) input.size = form.size || null
  if (form.brandId !== (initial.brandId ?? null)) input.brandId = form.brandId

  return input
}

export function GarmentForm({
  initial,
  categories,
  brands,
  colors,
  submitting,
  submitError,
  onSubmit,
  onCancel,
}: {
  initial?: ClothingPresenter
  categories: CategoryPresenter[]
  brands: BrandPresenter[]
  colors: ColorPresenter[]
  submitting: boolean
  submitError: string | null
  onSubmit: (input: CreateClothingInput | UpdateClothingInput) => void
  onCancel: () => void
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [categoryId, setCategoryId] = useState<number | ''>(initial?.categoryId ?? '')
  const [size, setSize] = useState(initial?.size ?? '')
  const [brandId, setBrandId] = useState<number | ''>(initial?.brandId ?? '')
  const [colorIds, setColorIds] = useState<number[]>(initial?.colors.map((c) => c.id) ?? [])
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? '')
  const [clientError, setClientError] = useState('')

  function toggleColor(id: number) {
    setColorIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
    setClientError('')
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!name.trim()) { setClientError('Indique un nom pour la pièce.'); return }
    if (categoryId === '') { setClientError('Choisis une catégorie.'); return }
    if (colorIds.length === 0) { setClientError('Choisis au moins une couleur.'); return }
    if (!isValidImageUrl(imageUrl)) { setClientError('Saisis une image valide (jpg, jpeg, png, gif, webp).'); return }

    if (initial) {
      const input = buildUpdateInput(initial, {
        name: name.trim(),
        categoryId: categoryId as number,
        size: size.trim(),
        brandId: brandId === '' ? null : (brandId as number),
        colorIds,
        imageUrl: imageUrl.trim(),
      })
      if (Object.keys(input).length === 0) { onCancel(); return }
      onSubmit(input)
    } else {
      onSubmit({
        name: name.trim(),
        categoryId: categoryId as number,
        imageUrl: imageUrl.trim(),
        colorIds,
        brandId: brandId === '' ? null : (brandId as number),
        size: size.trim() || null,
      })
    }
  }

  return (
    <div>
      <Link to="/dressing" className={`${textLink} mb-2`}>
        <Icon name="back" /> Mon dressing
      </Link>
      <Heading
        label="La collection"
        title={initial ? 'Modifier la pièce' : 'Ajouter une pièce'}
        intro="Renseigne les détails de ta pièce pour la retrouver et l'associer facilement."
      />

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[1fr_.65fr]">
        <div className="grid gap-5 border border-beige bg-paper p-5 sm:p-7">
          <Label title="Nom de la pièce">
            <input name="name" required maxLength={100} value={name} onChange={(e) => { setName(e.target.value); setClientError('') }} placeholder="Ex. Blazer oversize" className={field} />
          </Label>

          <div className="grid gap-5 sm:grid-cols-2">
            <Label title="Catégorie">
              <select name="category" required value={categoryId} onChange={(e) => { setCategoryId(e.target.value ? Number(e.target.value) : ''); setClientError('') }} className={field}>
                <option value="" disabled>Choisir une catégorie</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Label>
            <Label title="Taille (facultatif)">
              <input name="size" maxLength={30} value={size} onChange={(e) => setSize(e.target.value)} placeholder="Ex. M, 38, unique" className={field} />
            </Label>
          </div>

          <Label title="Marque (facultatif)">
            <select name="brand" value={brandId} onChange={(e) => setBrandId(e.target.value ? Number(e.target.value) : '')} className={field}>
              <option value="">Sans marque</option>
              {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </Label>

          <fieldset>
            <legend className="mb-2 font-medium">Couleurs</legend>
            <div className="flex flex-wrap gap-2">
              {colors.map((c) => {
                const active = colorIds.includes(c.id)
                return (
                  <button key={c.id} type="button" aria-pressed={active} className={`${secondary} ${active ? 'border-wine! text-wine' : ''}`} onClick={() => toggleColor(c.id)}>
                    <span className="size-3.5 rounded-full border border-black/25" style={{ backgroundColor: c.hexCode }} />
                    {c.name}
                    {active && <Icon name="check" className="size-4" />}
                  </button>
                )
              })}
            </div>
          </fieldset>

          <Label title="URL de l'image">
            <input type="text" inputMode="url" name="image" value={imageUrl} onChange={(e) => { setImageUrl(e.target.value); setClientError('') }} placeholder="https://… ou /images/…" className={field} />
          </Label>

          {(clientError || submitError) && (
            <p role="alert" className="text-wine">{clientError || submitError}</p>
          )}

          <div className="flex flex-wrap gap-3">
            <button className={primary} type="submit" disabled={submitting}>
              <Icon name="check" /> {submitting ? 'Enregistrement…' : 'Enregistrer la pièce'}
            </button>
            <button type="button" className={secondary} onClick={onCancel} disabled={submitting}>Annuler</button>
          </div>
        </div>

        <aside className="self-start border border-beige bg-paper p-5 sm:p-6">
          <h2 className="mb-3 font-serif text-2xl">Aperçu</h2>
          <div className="aspect-square overflow-hidden bg-linen">
            <Photo src={imageUrl.trim() || undefined} alt="Aperçu de la pièce" />
          </div>
        </aside>
      </form>
    </div>
  )
}
