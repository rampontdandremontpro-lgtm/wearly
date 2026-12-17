import { useEffect, useRef } from 'react'
import type { MannequinSettings } from './mannequinConfig'

/**
 * Mannequin procédural (canvas 2D), repris du prototype Figma Make.
 * Il dessine une silhouette approximative à partir d'anneaux projetés, ajustés à la
 * morphologie, aux mensurations et à la teinte de peau. Ce n'est **pas** une
 * simulation anatomique ni un outil de prédiction de taille de vêtement.
 */

type Point = [number, number, number]
type Ring = [number, number, number, number?, number?]

interface Tile {
  points: Point[]
  depth: number
  light: number
}

const WIDTH = 540
const HEIGHT = 620

function subtract(a: Point, b: Point): [number, number, number] {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

function cross(a: [number, number, number], b: [number, number, number]): [number, number, number] {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
}

export function Mannequin({
  settings,
  rotation,
  zoom,
}: {
  settings: MannequinSettings
  rotation: number
  zoom: number
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, WIDTH, HEIGHT)
    const ratio = zoom / 100

    // Ombre portée.
    ctx.fillStyle = '#55433927'
    ctx.beginPath()
    ctx.ellipse(WIDTH / 2, 550, 89 * ratio, 12 * ratio, 0, 0, 2 * Math.PI)
    ctx.fill()

    const theta = (rotation * Math.PI) / 180
    const c = Math.cos(theta)
    const si = Math.sin(theta)
    const scaleY = 0.86 + (settings.heightCm - 140) / 260

    const project = ([x, y, z]: Point): Point => [
      WIDTH / 2 + (x * c + z * si) * ratio,
      550 - (y * scaleY + (z * c - x * si) * 0.12) * ratio,
      z * c - x * si + y * 0.09,
    ]

    const tiles: Tile[] = []

    const mesh = (rings: Ring[]): void => {
      const n = 32
      const grid: Point[][] = rings.map(([y, rx, rz, x = 0, z = 0]) =>
        Array.from({ length: n }, (_, j) => {
          const a = (j / n) * Math.PI * 2
          return project([x + Math.cos(a) * rx, y, z + Math.sin(a) * rz])
        }),
      )
      for (let i = 0; i < grid.length - 1; i++) {
        for (let j = 0; j < n; j++) {
          const k = (j + 1) % n
          const quad: Point[] = [grid[i][j], grid[i + 1][j], grid[i + 1][k], grid[i][k]]
          const u = subtract(quad[1], quad[0])
          const v = subtract(quad[3], quad[0])
          const norm = cross(u, v)
          const dot = (-norm[0] * 0.49 - norm[1] * 0.45 + norm[2] * 0.73) / (Math.hypot(...norm) || 1)
          const depth = quad.reduce((sum, p) => sum + p[2], 0) / 4
          tiles.push({ points: quad, depth, light: 0.83 + dot * 0.29 })
        }
      }
    }

    const male = settings.baseModel === 'male'
    const bulk = 1 + (settings.weightKg - 59) / 245

    const shoulderFactors: Record<MannequinSettings['morphology'], number> = { A: 0.92, V: 1.13, H: 1, X: 1.03, O: 1 }
    const shoulders = (male ? 50 : 44) * bulk * shoulderFactors[settings.morphology]

    const waistFactor = settings.morphology === 'O' ? 1.25 : settings.morphology === 'H' ? 1.12 : settings.morphology === 'X' ? 0.95 : 1
    const waist = (27 + (settings.waistCm - 68) * 0.22) * bulk * waistFactor

    const hipFactor = settings.morphology === 'A' ? 1.13 : settings.morphology === 'V' ? 0.94 : 1
    const hip = (41 + (settings.hipCm - 94) * 0.24) * bulk * hipFactor

    const chest = (39 + (settings.chestCm - 88) * 0.2) * bulk

    mesh([
      [225, 3, 4],
      [244, hip * 0.83, 23],
      [258, hip, 25],
      [272, hip * 0.96, 24],
      [291, waist * 1.04, 20],
      [307, waist, 18],
      [323, (waist + chest) / 2, 21],
      [342, chest, 24],
      [358, shoulders, 22],
      [366, shoulders * 0.9, 19],
      [376, 24, 15],
      [382, 14, 12],
      [396, 13, 11],
      [401, 1, 1],
    ])
    mesh([
      [391, 1, 1],
      [396, 12, 13, 0, 4],
      [402, 16, 17, 0, 4],
      [413, 20, 20],
      [428, 22, 21],
      [444, 20, 19],
      [454, 14, 13],
      [459, 1, 1],
    ])
    for (const side of [-1, 1]) {
      mesh([
        [2, 1, 1, side * 22, 7],
        [4, 13, 24, side * 22, 10],
        [13, 13, 23, side * 23, 10],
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
        [263, 2, 2, side * hip * 0.54],
      ])
      mesh([
        [187, 1, 1, side * (shoulders + 14), 5],
        [194, 6, 5, side * (shoulders + 14), 5],
        [208, 8, 6, side * (shoulders + 13), 3],
        [221, 7, 7, side * (shoulders + 13)],
        [240, 8, 8, side * (shoulders + 12)],
        [263, 11 * bulk, 10, side * (shoulders + 10)],
        [286, 11 * bulk, 11, side * (shoulders + 7)],
        [312, 12 * bulk, 12, side * (shoulders + 5)],
        [335, 15 * bulk, 14, side * (shoulders + 1)],
        [352, 16 * bulk, 15, side * (shoulders - 3)],
        [367, 11 * bulk, 10, side * (shoulders - 6)],
        [374, 1, 1, side * (shoulders - 9)],
      ])
    }

    const rgb = [1, 3, 5].map((i) => parseInt(settings.skinColor.slice(i, i + 2), 16))
    tiles.sort((a, b) => a.depth - b.depth)
    for (const tile of tiles) {
      ctx.beginPath()
      tile.points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
      ctx.closePath()
      const fill = `rgb(${rgb.map((v) => Math.round(v * tile.light)).join(',')})`
      ctx.fillStyle = fill
      ctx.strokeStyle = fill
      ctx.lineWidth = 0.85
      ctx.stroke()
      ctx.fill()
    }
  }, [settings, rotation, zoom])

  return (
    <canvas
      ref={canvasRef}
      width={WIDTH}
      height={HEIGHT}
      role="img"
      aria-label="Mannequin virtuel, représentation approximative de ta silhouette"
      className="max-h-full w-full max-w-full object-contain"
    />
  )
}
