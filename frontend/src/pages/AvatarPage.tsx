import { useMemo, useState, type FormEvent } from 'react'
import type {
  AvatarPresenter,
  BodyMeasurementPresenter,
  CreateAvatarInput,
  Morphology,
  PutMeasurementsInput,
  UpdateAvatarInput,
} from '../types'
import { useAvatar } from '../hooks/useAvatar'
import { useToast } from '../components/ui/toastContext'
import { createAvatar, deleteAvatar, putMeasurements, updateAvatar } from '../api/avatar.api'
import { MannequinView } from '../components/avatar/MannequinView'
import {
  DEFAULT_MEASUREMENTS,
  MEASUREMENT_FIELDS,
  SKINS,
  resolveMannequinSettings,
  type AvatarDraft,
  type MeasurementKey,
} from '../components/avatar/mannequinConfig'
import type { FramingMode } from '../components/avatar/three/constants'
import { Heading } from '../components/ui/Heading'
import { Loading } from '../components/ui/Loading'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { Icon } from '../components/ui/Icon'
import { primary, secondary, textLink } from '../components/ui/classes'

/** Construit le brouillon de référence à partir des données sauvegardées (null si absentes). */
function buildDraft(avatar: AvatarPresenter | null, measurements: BodyMeasurementPresenter | null): AvatarDraft {
  return {
    baseModel: avatar?.baseModel ?? 'female',
    morphology: avatar?.morphology ?? null,
    skinColor: avatar?.skinColor ?? null,
    heightCm: measurements?.heightCm ?? null,
    weightKg: measurements?.weightKg ?? null,
    chestCm: measurements?.chestCm ?? null,
    waistCm: measurements?.waistCm ?? null,
    hipCm: measurements?.hipCm ?? null,
  }
}

/** Construit le corps PATCH (seuls les champs de l'avatar réellement modifiés). */
function buildAvatarUpdate(avatar: AvatarPresenter, draft: AvatarDraft): UpdateAvatarInput {
  const update: UpdateAvatarInput = {}
  if (draft.baseModel !== avatar.baseModel) update.baseModel = draft.baseModel
  if (draft.morphology !== avatar.morphology) update.morphology = draft.morphology
  if (draft.skinColor !== avatar.skinColor) update.skinColor = draft.skinColor
  return update
}

/** Construit le corps PUT des mensurations (5 champs `number | null`). */
function buildMeasurementsInput(draft: AvatarDraft): PutMeasurementsInput {
  return {
    heightCm: draft.heightCm,
    weightKg: draft.weightKg,
    chestCm: draft.chestCm,
    waistCm: draft.waistCm,
    hipCm: draft.hipCm,
  }
}

/** Comparaison structurelle de deux brouillons (détecte les modifications non enregistrées). */
function isDraftEqual(a: AvatarDraft, b: AvatarDraft): boolean {
  return (
    a.baseModel === b.baseModel &&
    a.morphology === b.morphology &&
    a.skinColor === b.skinColor &&
    a.heightCm === b.heightCm &&
    a.weightKg === b.weightKg &&
    a.chestCm === b.chestCm &&
    a.waistCm === b.waistCm &&
    a.hipCm === b.hipCm
  )
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : 'Erreur inconnue'
}

export function AvatarPage() {
  const { notify } = useToast()
  const { avatar, measurements, loading, error, reload, setData } = useAvatar()

  // Modifications non enregistrées (surcouche du brouillon de référence).
  const [edits, setEdits] = useState<Partial<AvatarDraft>>({})
  const [rotation, setRotation] = useState(20)
  const [zoom, setZoom] = useState(100)
  const [framing, setFraming] = useState<FramingMode>('reference')
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  // Brouillon de référence (données sauvegardées) et brouillon effectif (avec modifications).
  const baseDraft = useMemo(() => buildDraft(avatar, measurements), [avatar, measurements])
  const draft = useMemo(() => ({ ...baseDraft, ...edits }), [baseDraft, edits])
  const mannequinSettings = useMemo(() => resolveMannequinSettings(draft), [draft])

  const dirty = !isDraftEqual(draft, baseDraft)

  function updateDraft(patch: Partial<AvatarDraft>): void {
    setEdits((current) => ({ ...current, ...patch }))
  }

  function setMeasurement(key: MeasurementKey, value: number | null): void {
    setEdits((current) => {
      const next: Partial<AvatarDraft> = { ...current }
      next[key] = value
      return next
    })
  }

  function toggleMorphology(value: Morphology): void {
    updateDraft({ morphology: draft.morphology === value ? null : value })
  }

  function toggleSkin(hex: string): void {
    updateDraft({ skinColor: draft.skinColor === hex ? null : hex })
  }

  function handleReset(): void {
    setEdits({})
  }

  async function handleSave(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    if (saving) return
    setSaving(true)

    try {
      let currentAvatar = avatar
      if (currentAvatar === null) {
        const input: CreateAvatarInput = {
          baseModel: draft.baseModel,
          morphology: draft.morphology ?? null,
          skinColor: draft.skinColor ?? null,
        }
        currentAvatar = await createAvatar(input)
      } else {
        const update = buildAvatarUpdate(currentAvatar, draft)
        if (Object.keys(update).length > 0) {
          currentAvatar = await updateAvatar(update)
        }
      }

      try {
        const savedMeasurements = await putMeasurements(buildMeasurementsInput(draft))
        setData(currentAvatar, savedMeasurements)
        setEdits({})
        notify('Avatar et mensurations enregistrés.')
      } catch (measurementError) {
        // Avatar enregistré, mensurations en échec : on conserve les modifications pour réessayer.
        setData(currentAvatar, measurements)
        notify(`Avatar enregistré, mais les mensurations ont échoué : ${messageOf(measurementError)}`)
      }
    } catch (saveError) {
      notify(messageOf(saveError))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(): Promise<void> {
    setConfirmDelete(false)
    try {
      await deleteAvatar()
      setData(null, null)
      setEdits({})
      notify('Avatar supprimé.')
    } catch (deleteError) {
      notify(messageOf(deleteError))
    }
  }

  if (error) {
    return <ErrorMessage message={error} retry={reload} />
  }
  if (loading) {
    return <Loading />
  }

  const hasAvatar = avatar != null

  return (
    <div>
      <Heading
        label="Ta silhouette"
        title="Mon avatar"
        intro="Ajuste les proportions de ton mannequin. La silhouette est approximative et ne prédit pas la coupe d'un vêtement."
        action={
          hasAvatar ? (
            <button className={secondary} onClick={() => setConfirmDelete(true)}>
              <Icon name="trash" /> Supprimer
            </button>
          ) : undefined
        }
      />

      <div className="grid items-start gap-5 lg:grid-cols-2">
        {/* Aperçu et caméra */}
        <section className="overflow-hidden border border-beige bg-paper">
          <div className="grid h-[370px] place-items-center overflow-hidden bg-linen sm:h-[520px]">
            <MannequinView
              settings={mannequinSettings}
              framing={framing}
              rotation={rotation}
              zoom={zoom}
              onRotationChange={setRotation}
              onZoomChange={setZoom}
            />
          </div>
          <div className="grid gap-2 p-4 sm:grid-cols-2 sm:gap-4">
            <label className="flex min-h-11 flex-col justify-center gap-1">
              <span>Rotation · {rotation}°</span>
              <input type="range" className="w-full accent-wine" min={-180} max={180} value={rotation} onChange={(e) => setRotation(Number(e.target.value))} />
            </label>
            <label className="flex min-h-11 flex-col justify-center gap-1">
              <span>Zoom · {zoom} %</span>
              <input type="range" className="w-full accent-wine" min={65} max={128} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
            </label>
            <button type="button" className={`${textLink} justify-self-start`} onClick={() => setFraming('fit')}>
              <Icon name="rotate" /> Ajuster la vue
            </button>
            <button type="button" className={`${textLink} justify-self-start`} onClick={() => { setFraming('reference'); setRotation(20); setZoom(100) }}>
              <Icon name="rotate" /> Réinitialiser la vue
            </button>
          </div>
        </section>

        {/* Formulaire */}
        <form className="grid gap-5 border border-beige bg-paper p-5 sm:p-7" onSubmit={handleSave}>
          <fieldset>
            <legend className="mb-2 font-semibold">Type de mannequin</legend>
            <div className="flex flex-wrap gap-2">
              {(['female', 'male'] as const).map((model) => (
                <button
                  key={model}
                  type="button"
                  aria-pressed={draft.baseModel === model}
                  className={draft.baseModel === model ? primary : secondary}
                  onClick={() => updateDraft({ baseModel: model })}
                >
                  {model === 'female' ? 'Féminin' : 'Masculin'}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="grid gap-1">
            <legend className="mb-2 font-semibold">Mensurations</legend>
            {MEASUREMENT_FIELDS.map((field) => {
              const value = draft[field.key]
              return (
                <div key={field.key} className="grid min-h-11 items-center gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span>{field.label}</span>
                    <span className="flex items-center gap-2">
                      <span className={value === null ? 'text-muted' : 'text-wine'}>
                        {value === null ? 'Non renseigné' : `${value} ${field.unit}`}
                      </span>
                      {value !== null && (
                        <button type="button" className={`${textLink} min-h-0`} onClick={() => setMeasurement(field.key, null)}>
                          Effacer
                        </button>
                      )}
                    </span>
                  </div>
                  <input
                    type="range"
                    className="w-full accent-wine"
                    min={field.min}
                    max={field.max}
                    value={value ?? DEFAULT_MEASUREMENTS[field.key]}
                    onChange={(e) => setMeasurement(field.key, Number(e.target.value))}
                    aria-label={`${field.label} (${field.unit})`}
                  />
                </div>
              )
            })}
          </fieldset>

          <fieldset>
            <legend className="mb-2 font-semibold">Morphologie</legend>
            <div className="flex flex-wrap gap-2">
              {(['A', 'V', 'H', 'X', 'O'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-label={`Morphologie ${m}`}
                  aria-pressed={draft.morphology === m}
                  className={draft.morphology === m ? primary : secondary}
                  onClick={() => toggleMorphology(m)}
                >
                  {m}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-2 font-semibold">Couleur de peau</legend>
            <div className="flex flex-wrap gap-2">
              {SKINS.map((skin) => (
                <button
                  key={skin.hex}
                  type="button"
                  aria-label={skin.name}
                  title={skin.name}
                  aria-pressed={draft.skinColor === skin.hex}
                  className={`grid size-11 place-items-center rounded-full border ${draft.skinColor === skin.hex ? 'border-wine ring-1 ring-wine' : 'border-beige'}`}
                  onClick={() => toggleSkin(skin.hex)}
                >
                  <span className="size-7 rounded-full border border-black/25" style={{ backgroundColor: skin.hex }} />
                </button>
              ))}
            </div>
            <p className="mt-2 text-muted">{SKINS.find((skin) => skin.hex === draft.skinColor)?.name ?? 'Non définie'}</p>
          </fieldset>

          {dirty && (
            <p className="text-sm text-muted" aria-live="polite">
              Modifications non enregistrées.
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <button type="submit" className={primary} disabled={saving}>
              <Icon name="check" /> {saving ? 'Enregistrement…' : 'Enregistrer mon avatar'}
            </button>
            <button type="button" className={secondary} onClick={handleReset} disabled={saving}>
              Annuler les changements
            </button>
          </div>
        </form>
      </div>

      {confirmDelete && (
        <ConfirmDialog
          title="Supprimer ton avatar ?"
          description="Ton avatar et ses mensurations seront supprimés. Cette action est irréversible."
          onCancel={() => setConfirmDelete(false)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  )
}
