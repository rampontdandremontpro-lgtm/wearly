/** Mode de cadrage : référence fixe (comparaison des tailles) ou ajusté au mannequin. */
export type FramingMode = 'reference' | 'fit'

/** Hauteur maximale autorisée (mètres) : 205 cm — sert de plage de référence au cadrage. */
export const REFERENCE_MAX_HEIGHT = 2.05

/**
 * Cible verticale **fixe** du cadrage de référence (mètres).
 * Les pieds (y = 0) sont donc toujours ancrés à la même position à l'écran,
 * quelle que soit la taille : 140 cm apparaît réellement plus petit que 205 cm.
 */
export const REFERENCE_TARGET_Y = 0.9

/** Distance caméra **fixe** du cadrage de référence (cadre toute la plage 0 → 2,05 m). */
export const REFERENCE_DISTANCE = 3.4

/** Zoom du curseur (65–128 %) → distance caméra (128 % = plus proche). */
export function zoomToDistance(zoom: number, base: number): number {
  return base / (zoom / 100)
}

/** Distance caméra → pourcentage de zoom (arrondi). */
export function distanceToZoom(distance: number, base: number): number {
  return Math.round((base / distance) * 100)
}

/** Distance « Ajuster la vue » : cadre le mannequin courant avec une marge. */
export function fitDistance(height: number): number {
  return height * 1.6
}

/** Cible verticale « Ajuster la vue » : centre du mannequin courant. */
export function fitCenterY(height: number): number {
  return height / 2
}
