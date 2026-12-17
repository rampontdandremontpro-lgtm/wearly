import * as THREE from 'three'
import type { MannequinSettings } from '../mannequinConfig'

/**
 * Géométrie procédurale du mannequin 3D (lisse, sans facettes).
 *
 * - Anneaux empilés (tronc, tête, jambes, bras), échantillonnés en 64 segments.
 * - **Interpolation Catmull-Rom** des profils (rayons et décalages) entre anneaux :
 *   les transitions verticales (épaules, bassin, cou) sont des courbes douces, pas des
 *   segments de droite.
 * - Sommets partagés + **normales lissées** (`computeVertexNormals`).
 *
 * **Convention** : `1 unité = 1 m`, hauteur = `heightCm / 100`, pieds à `y = 0`,
 * `+x` droite, `+y` haut, `+z` avant.
 */

type Ring = [number, number, number, number?, number?]

const SEGMENTS = 64
/** Nombre de sous-anneaux interpolés entre deux anneaux (lissage Catmull-Rom). */
const SUBDIVISIONS = 3

export type MannequinShape = Omit<MannequinSettings, 'skinColor'>

interface Proportions {
  bulk: number
  shoulders: number
  waist: number
  hip: number
  chest: number
}

/** Proportions (épaules, taille, hanches, poitrine, corpulence) — formules du Canvas 2D,
 * avec des bases différenciées selon la silhouette (homme = épaules larges / hanches
 * étroites, femme = épaules fines / hanches larges). */
export function computeProportions(shape: MannequinShape): Proportions {
  const male = shape.baseModel === 'male'
  const bulk = 1 + (shape.weightKg - 59) / 245
  const shoulderFactors: Record<MannequinShape['morphology'], number> = { A: 0.92, V: 1.13, H: 1, X: 1.03, O: 1 }
  const shoulders = (male ? 52 : 42) * bulk * shoulderFactors[shape.morphology]
  const waistFactor = shape.morphology === 'O' ? 1.25 : shape.morphology === 'H' ? 1.12 : shape.morphology === 'X' ? 0.95 : 1
  const waist = ((male ? 29 : 26) + (shape.waistCm - 68) * 0.22) * bulk * waistFactor
  const hipFactor = shape.morphology === 'A' ? 1.13 : shape.morphology === 'V' ? 0.94 : 1
  const hip = ((male ? 38 : 44) + (shape.hipCm - 94) * 0.24) * bulk * hipFactor
  const chest = ((male ? 41 : 37) + (shape.chestCm - 88) * 0.2) * bulk
  return { bulk, shoulders, waist, hip, chest }
}

/**
 * Anneaux du corps. Finitions :
 * - **pente d'épaules naturelle** (du cou vers le deltoïde, trapèze) ;
 * - hanches et taille continues ; cou non pincé ;
 * - pieds et mains arrondis (pas de pointes) ;
 * - bras en légère pose A (écartés du torse) pour un futur habillage.
 */
export function buildRings(shape: MannequinShape): Ring[][] {
  const { bulk, shoulders, waist, hip, chest } = computeProportions(shape)

  const torso: Ring[] = [
    [225, 14, 11],
    [240, hip * 0.7, 20],
    [254, hip * 0.95, 24],
    [268, hip, 25],
    [282, hip * 0.88, 23],
    [296, waist, 19],
    [310, waist * 1.03, 18],
    [324, (waist + chest) / 2, 21],
    [340, chest, 24],
    [352, shoulders, 22],
    [360, shoulders * 0.94, 21],
    [368, shoulders * 0.75, 19],
    [376, shoulders * 0.48, 17],
    [384, 20, 15],
    [392, 14, 13],
    [400, 10, 10],
    [406, 7, 7],
  ]

  const head: Ring[] = [
    [400, 7, 7],
    [406, 12, 13, 0, 4],
    [412, 16, 17, 0, 4],
    [420, 20, 20],
    [432, 22, 21],
    [446, 20, 19],
    [454, 11, 11],
    [459, 7, 7],
  ]

  const parts: Ring[][] = [torso, head]

  for (const side of [-1, 1]) {
    parts.push([
      [2, 5, 7, side * 22, 12],
      [4, 9, 13, side * 22, 10],
      [13, 10, 12, side * 23, 8],
      [25, 10, 14, side * 23, 3],
      [45, 10, 11, side * 23],
      [71, 13 * bulk, 13, side * 23],
      [95, 15 * bulk, 15, side * 23],
      [120, 13 * bulk, 15, side * 23],
      [147, 16 * bulk, 17, side * 22],
      [177, 19 * bulk, 20, side * 22],
      [206, 22 * bulk, 23, side * hip * 0.53],
      [232, 22 * bulk, 23, side * hip * 0.53],
      [250, 18 * bulk, 20, side * hip * 0.53],
      [263, 15, 15, side * hip * 0.56],
    ])

    parts.push([
      [187, 4, 3, side * (shoulders + 18), 6],
      [194, 6, 5, side * (shoulders + 18), 5],
      [208, 8, 6, side * (shoulders + 17), 3],
      [221, 8, 7, side * (shoulders + 17)],
      [240, 9, 8, side * (shoulders + 16)],
      [263, 11 * bulk, 10, side * (shoulders + 15)],
      [286, 11 * bulk, 11, side * (shoulders + 14)],
      [312, 12 * bulk, 12, side * (shoulders + 13)],
      [335, 15 * bulk, 14, side * (shoulders + 12)],
      [352, 16 * bulk, 15, side * (shoulders + 8)],
    ])
  }

  return parts
}

/** Interpolation Catmull-Rom d'une séquence de valeurs (1D). */
function catmullRom(p0: number, p1: number, p2: number, p3: number, t: number): number {
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t)
}

/** Lisse une séquence de valeurs (échantillonne `subdivisions` points par segment). */
function smoothValues(values: number[], subdivisions: number): number[] {
  const n = values.length
  const result: number[] = []
  for (let i = 0; i < n - 1; i++) {
    const p0 = values[Math.max(0, i - 1)]
    const p1 = values[i]
    const p2 = values[i + 1]
    const p3 = values[Math.min(n - 1, i + 2)]
    for (let s = 0; s < subdivisions; s++) {
      result.push(catmullRom(p0, p1, p2, p3, s / subdivisions))
    }
  }
  result.push(values[n - 1])
  return result
}

/** Lisse une liste d'anneaux : interpole chaque paramètre (y, rx, rz, x, z). */
function smoothRings(rings: Ring[], subdivisions: number): Ring[] {
  const sy = smoothValues(rings.map((r) => r[0]), subdivisions)
  const srx = smoothValues(rings.map((r) => r[1]), subdivisions)
  const srz = smoothValues(rings.map((r) => r[2]), subdivisions)
  const sx = smoothValues(rings.map((r) => r[3] ?? 0), subdivisions)
  const sz = smoothValues(rings.map((r) => r[4] ?? 0), subdivisions)
  return sy.map((y, i) => [y, srx[i], srz[i], sx[i], sz[i]])
}

/**
 * Construit le maillage 3D lisse du mannequin.
 * La hauteur réelle dépend de `heightCm` (1 unité = 1 m), pieds à `y = 0`.
 */
export function buildMannequinGeometry(shape: MannequinShape): THREE.BufferGeometry {
  const parts = buildRings(shape).map((rings) => smoothRings(rings, SUBDIVISIONS))

  const positions: number[] = []
  const indices: number[] = []

  for (const rings of parts) {
    const base = positions.length / 3

    for (const [y, rx, rz, x = 0, z = 0] of rings) {
      for (let j = 0; j < SEGMENTS; j++) {
        const a = (j / SEGMENTS) * Math.PI * 2
        positions.push(x + Math.cos(a) * rx, y, z + Math.sin(a) * rz)
      }
    }

    for (let i = 0; i < rings.length - 1; i++) {
      for (let j = 0; j < SEGMENTS; j++) {
        const k = (j + 1) % SEGMENTS
        const a = base + i * SEGMENTS + j
        const b = base + i * SEGMENTS + k
        const c = base + (i + 1) * SEGMENTS + k
        const d = base + (i + 1) * SEGMENTS + j
        indices.push(a, d, c, a, c, b)
      }
    }
  }

  let minY = Infinity
  let maxY = -Infinity
  for (let i = 1; i < positions.length; i += 3) {
    if (positions[i] < minY) minY = positions[i]
    if (positions[i] > maxY) maxY = positions[i]
  }
  const worldHeight = shape.heightCm / 100
  const scale = worldHeight / (maxY - minY || 1)
  for (let i = 0; i < positions.length; i += 3) {
    positions[i] *= scale
    positions[i + 1] = (positions[i + 1] - minY) * scale
    positions[i + 2] *= scale
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}
