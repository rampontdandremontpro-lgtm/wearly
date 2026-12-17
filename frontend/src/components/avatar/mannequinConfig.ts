import type { AvatarBaseModel, Morphology } from '../../types'

/** Réglages visuels du mannequin (toutes valeurs non nulles pour le rendu). */
export interface MannequinSettings {
  baseModel: AvatarBaseModel
  morphology: Morphology
  skinColor: string
  heightCm: number
  weightKg: number
  chestCm: number
  waistCm: number
  hipCm: number
}

/** Brouillon éditable de l'avatar (valeurs nullables, conformes aux contrats API). */
export interface AvatarDraft {
  baseModel: AvatarBaseModel
  morphology: Morphology | null
  skinColor: string | null
  heightCm: number | null
  weightKg: number | null
  chestCm: number | null
  waistCm: number | null
  hipCm: number | null
}

/** Clé d'une mensuration (les cinq champs `number | null` du contrat). */
export type MeasurementKey = 'heightCm' | 'weightKg' | 'chestCm' | 'waistCm' | 'hipCm'

/** Teintes de peau proposées (reprises du prototype Figma). */
export const SKINS = [
  { name: 'Porcelaine', hex: '#e6c2a6' },
  { name: 'Beige doré', hex: '#c69778' },
  { name: 'Miel', hex: '#a97958' },
  { name: 'Brun', hex: '#84543d' },
  { name: 'Ébène', hex: '#553629' },
] as const

/** Valeurs d'aperçu du mannequin lorsqu'aucune valeur n'est renseignée (jamais enregistrées). */
export const DEFAULT_MEASUREMENTS = {
  heightCm: 168,
  weightKg: 59,
  chestCm: 88,
  waistCm: 68,
  hipCm: 94,
} as const

/** Morphologie et teinte utilisées par le mannequin quand les champs sont `null`. */
export const DEFAULT_MORPHOLOGY: Morphology = 'X'
export const DEFAULT_SKIN_COLOR: string = SKINS[1].hex

/** Définition d'un curseur de mensuration. */
export interface MeasurementField {
  key: MeasurementKey
  label: string
  min: number
  max: number
  unit: string
}

/** Curseurs de mensurations (plages reprises du prototype Figma). */
export const MEASUREMENT_FIELDS: MeasurementField[] = [
  { key: 'heightCm', label: 'Taille', min: 140, max: 205, unit: 'cm' },
  { key: 'weightKg', label: 'Poids', min: 40, max: 150, unit: 'kg' },
  { key: 'chestCm', label: 'Tour de poitrine', min: 65, max: 145, unit: 'cm' },
  { key: 'waistCm', label: 'Tour de taille', min: 50, max: 140, unit: 'cm' },
  { key: 'hipCm', label: 'Tour de hanches', min: 70, max: 155, unit: 'cm' },
]

/**
 * Résout les réglages visuels (non nuls) du mannequin à partir d'un brouillon nullable.
 * Les valeurs `null` sont remplacées par des valeurs d'aperçu **sans être enregistrées**.
 */
export function resolveMannequinSettings(draft: AvatarDraft): MannequinSettings {
  return {
    baseModel: draft.baseModel,
    morphology: draft.morphology ?? DEFAULT_MORPHOLOGY,
    skinColor: draft.skinColor ?? DEFAULT_SKIN_COLOR,
    heightCm: draft.heightCm ?? DEFAULT_MEASUREMENTS.heightCm,
    weightKg: draft.weightKg ?? DEFAULT_MEASUREMENTS.weightKg,
    chestCm: draft.chestCm ?? DEFAULT_MEASUREMENTS.chestCm,
    waistCm: draft.waistCm ?? DEFAULT_MEASUREMENTS.waistCm,
    hipCm: draft.hipCm ?? DEFAULT_MEASUREMENTS.hipCm,
  }
}
