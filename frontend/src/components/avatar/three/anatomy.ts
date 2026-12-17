import { computeProportions, type MannequinShape } from './buildMannequinGeometry'

/**
 * Repères anatomiques et profils de sections pour le futur habillage.
 *
 * **Convention de coordonnées** (identique à la géométrie) :
 * - `1 unité = 1 mètre` (hauteur réelle = `heightCm / 100`) ;
 * - origine `y = 0` aux pieds, `+x` = droite, `+y` = haut, `+z` = avant (antérieur).
 *
 * Les points et profils sont **recalculés** à chaque changement de morphologie ou de
 * mensuration (ils dérivent de `computeProportions`).
 */

export type LandmarkName =
  | 'neck'
  | 'shoulderLeft'
  | 'shoulderRight'
  | 'chest'
  | 'waist'
  | 'hipLeft'
  | 'hipRight'
  | 'elbowLeft'
  | 'elbowRight'
  | 'wristLeft'
  | 'wristRight'
  | 'kneeLeft'
  | 'kneeRight'
  | 'ankleLeft'
  | 'ankleRight'

export type Vec3 = [number, number, number]

export interface SectionProfile {
  name: string
  /** Hauteur (y monde, mètres). */
  height: number
  /** Demi-largeur (mètres). */
  radiusX: number
  /** Demi-profondeur (mètres). */
  radiusZ: number
}

/** Bornes verticales du maillage (en unités « canvas », avant normalisation). */
const MIN_Y = 2
const MAX_Y = 459

/** Convertit un point (unités canvas) en coordonnées monde (mètres). */
function toWorld(shape: MannequinShape, x: number, y: number, z: number): Vec3 {
  const scale = shape.heightCm / 100 / (MAX_Y - MIN_Y)
  return [x * scale, (y - MIN_Y) * scale, z * scale]
}

/** Repères anatomiques (joints / centres), en mètres. */
export function computeLandmarks(shape: MannequinShape): Record<LandmarkName, Vec3> {
  const p = computeProportions(shape)
  const shoulderX = p.shoulders
  const elbowX = p.shoulders + 14
  const wristX = p.shoulders + 17
  const legX = 23

  return {
    neck: toWorld(shape, 0, 406, 0),
    shoulderLeft: toWorld(shape, -shoulderX, 352, 0),
    shoulderRight: toWorld(shape, shoulderX, 352, 0),
    chest: toWorld(shape, 0, 340, 0),
    waist: toWorld(shape, 0, 296, 0),
    hipLeft: toWorld(shape, -p.hip, 268, 0),
    hipRight: toWorld(shape, p.hip, 268, 0),
    elbowLeft: toWorld(shape, -elbowX, 286, 0),
    elbowRight: toWorld(shape, elbowX, 286, 0),
    wristLeft: toWorld(shape, -wristX, 208, 3),
    wristRight: toWorld(shape, wristX, 208, 3),
    kneeLeft: toWorld(shape, -legX, 95, 0),
    kneeRight: toWorld(shape, legX, 95, 0),
    ankleLeft: toWorld(shape, -legX, 13, 8),
    ankleRight: toWorld(shape, legX, 13, 8),
  }
}

/** Profils de sections corporelles (ellipses) exploitables par de futurs vêtements. */
export function computeSectionProfiles(shape: MannequinShape): SectionProfile[] {
  const p = computeProportions(shape)
  const scale = shape.heightCm / 100 / (MAX_Y - MIN_Y)
  const sections = [
    { name: 'cou', height: 406, radiusX: 7, radiusZ: 7 },
    { name: 'poitrine', height: 340, radiusX: p.chest, radiusZ: 24 },
    { name: 'taille', height: 296, radiusX: p.waist, radiusZ: 19 },
    { name: 'hanches', height: 268, radiusX: p.hip, radiusZ: 25 },
  ]
  return sections.map((s) => ({
    name: s.name,
    height: (s.height - MIN_Y) * scale,
    radiusX: s.radiusX * scale,
    radiusZ: s.radiusZ * scale,
  }))
}
