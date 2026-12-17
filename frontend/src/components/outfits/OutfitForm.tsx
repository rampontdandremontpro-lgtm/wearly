import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import type { ClothingPresenter, CreateOutfitInput, OutfitPresenter, UpdateOutfitInput } from '../../types'
import { Photo } from '../ui/Photo'
import { Icon } from '../ui/Icon'
import { IconButton } from '../ui/IconButton'
import { Label } from '../ui/Label'
import { Empty } from '../ui/Empty'
import { Heading } from '../ui/Heading'
import { field, primary, secondary, textLink } from '../ui/classes'

function normalize(value: string): string {
  return value.toLocaleLowerCase('fr').normalize('NFD').replace(/\p{Diacritic}/gu, '')
}

/** Construit un `UpdateOutfitInput` ne contenant que les champs réellement modifiés. */
function buildUpdateInput(
  initial: OutfitPresenter,
  form: { name: string; description: string; picked: number[] },
): UpdateOutfitInput {
  const input: UpdateOutfitInput = {}

  if (form.name !== initial.name) input.name = form.name

  const newDescription = form.description === '' ? null : form.description
  if (newDescription !== (initial.description ?? null)) input.description = newDescription

  const initialIds = initial.clothes.map((c) => c.id).slice().sort()
  const newIds = form.picked.slice().sort()
  if (newIds.join(',') !== initialIds.join(',')) input.clothingIds = form.picked

  return input
}

export function OutfitForm({
  initial,
  clothes,
  submitting,
  submitError,
  onSubmit,
  onCancel,
}: {
  initial?: OutfitPresenter
  clothes: ClothingPresenter[]
  submitting: boolean
  submitError: string | null
  onSubmit: (input: CreateOutfitInput | UpdateOutfitInput) => void
  onCancel: () => void
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [picked, setPicked] = useState<number[]>(initial?.clothes.map((c) => c.id) ?? [])
  const [query, setQuery] = useState('')
  const [clientError, setClientError] = useState('')

  const selected = clothes.filter((c) => picked.includes(c.id))
  const visible = clothes.filter((c) => !query.trim() || normalize(c.name).includes(normalize(query.trim())))

  function toggle(id: number) {
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
    setClientError('')
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!name.trim()) { setClientError('Donne un nom à ta tenue.'); return }
    if (picked.length === 0) { setClientError('Sélectionne au moins une pièce.'); return }

    if (initial) {
      const input = buildUpdateInput(initial, { name: name.trim(), description: description.trim(), picked })
      if (Object.keys(input).length === 0) { onCancel(); return }
      onSubmit(input)
    } else {
      onSubmit({ name: name.trim(), description: description.trim() || null, clothingIds: picked })
    }
  }

  return (
    <div>
      <Link to="/tenues" className={`${textLink} mb-2`}>
        <Icon name="back" /> Mes tenues
      </Link>
      <Heading
        label="L'atelier"
        title={initial ? 'Modifier la tenue' : 'Créer une tenue'}
        intro="Sélectionne des pièces du dressing et regarde ton look prendre forme."
      />

      <div className="grid items-start gap-6 lg:grid-cols-[.85fr_1.15fr]">
        <section className="border border-beige bg-paper p-4 sm:p-6">
          <h2 className="mb-3 font-serif text-2xl">Dans ton dressing</h2>
          <Label title="Rechercher une pièce">
            <input type="search" className={field} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Nom…" />
          </Label>
          {visible.length ? (
            <div className="mt-4 grid grid-cols-2 gap-2 sm:gap-3">
              {visible.map((item) => {
                const active = picked.includes(item.id)
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggle(item.id)}
                    className={`min-w-0 border text-left hover:bg-linen ${active ? 'border-wine bg-linen' : 'border-beige'}`}
                  >
                    <div className="aspect-[1.45] overflow-hidden">
                      <Photo src={item.imageUrl} alt={item.name} />
                    </div>
                    <span className="flex min-h-11 items-center justify-between gap-1 p-2">
                      <span className="min-w-0 break-words">{item.name}</span>
                      <Icon name={active ? 'check' : 'plus'} className="size-4 text-wine" />
                    </span>
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="mt-4">
              <Empty
                title="Aucune pièce disponible"
                caption={clothes.length ? 'Modifie ta recherche pour retrouver tes pièces.' : 'Ajoute une pièce au dressing avant de composer ta tenue.'}
                action={!clothes.length ? <Link to="/dressing/nouveau" className={textLink}>Ajouter une pièce</Link> : undefined}
              />
            </div>
          )}
        </section>

        <form className="grid gap-4 border border-beige bg-paper p-4 sm:p-6" onSubmit={handleSubmit}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-2xl">Ta composition</h2>
            <span className="text-muted" aria-live="polite">
              {picked.length} pièce{picked.length === 1 ? '' : 's'}
            </span>
          </div>

          {selected.length ? (
            <div className="grid grid-cols-2 gap-2 bg-linen p-2 sm:grid-cols-3">
              {selected.map((item) => (
                <div className="relative min-w-0 border border-beige bg-paper" key={item.id}>
                  <div className="aspect-square overflow-hidden">
                    <Photo src={item.imageUrl} alt={item.name} />
                  </div>
                  <div className="absolute top-1 right-1">
                    <IconButton label={`Retirer ${item.name}`} icon="close" onClick={() => toggle(item.id)} />
                  </div>
                  <span className="block break-words p-2">{item.name}</span>
                </div>
              ))}
            </div>
          ) : (
            <Empty title="Une toile blanche" caption="Ajoute une pièce depuis le dressing pour commencer." />
          )}

          <Label title="Nom de la tenue">
            <input name="name" className={field} maxLength={100} value={name} onChange={(e) => { setName(e.target.value); setClientError('') }} placeholder="Ex. Dimanche en ville" required />
          </Label>

          <Label title="Description (facultatif)">
            <textarea name="description" className={field} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Décris l'esprit de cette tenue…" />
          </Label>

          {(clientError || submitError) && <p role="alert" className="text-wine">{clientError || submitError}</p>}

          <div className="flex flex-wrap gap-3">
            <button className={primary} type="submit" disabled={submitting}>
              <Icon name="check" /> {submitting ? 'Enregistrement…' : 'Enregistrer la tenue'}
            </button>
            <button type="button" className={secondary} onClick={onCancel} disabled={submitting}>Annuler</button>
          </div>
        </form>
      </div>
    </div>
  )
}
