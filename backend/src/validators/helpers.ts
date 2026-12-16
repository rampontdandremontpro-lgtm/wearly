import { badRequest } from '../middlewares/AppError'

/**
 * Utilitaires de validation partagés.
 *
 * Toutes les données HTTP entrantes sont traitées comme `unknown` et validées ici :
 * TypeScript (et `Omit`/`Partial`/`Pick`) décrit la forme attendue à la compilation,
 * mais ne vérifie **rien à l'exécution** — c'est le rôle de ces fonctions.
 */

/** Longueurs maximales alignées sur le schéma SQL (VARCHAR). */
export const MAX_NAME_LENGTH = 100
export const MAX_IMAGE_URL_LENGTH = 2048
export const MAX_SIZE_LENGTH = 30

/** Capacité de la colonne TEXT MySQL/MariaDB (65 535 octets, soit ≤ 16 383 caractères utf8mb4). */
export const MAX_TEXT_BYTES = 65535

/** Extensions d'image autorisées pour `imageUrl`. */
export const ALLOWED_IMAGE_EXTENSIONS = /\.(jpe?g|png|gif|webp)$/i

/** Vérifie qu'une valeur est un objet JSON (ni tableau, ni null). */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Chaîne non vide, éventuellement limitée en longueur. */
export function requireNonEmptyString(value: unknown, field: string, maxLength?: number): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw badRequest(`Le champ « ${field} » est obligatoire et doit être une chaîne non vide.`)
  }
  const trimmed = value.trim()
  if (maxLength !== undefined && trimmed.length > maxLength) {
    throw badRequest(`Le champ « ${field} » dépasse ${maxLength} caractères.`)
  }
  return trimmed
}

/** Entier strictement positif. */
export function parsePositiveInt(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value <= 0) {
    throw badRequest(`Le champ « ${field} » doit être un entier positif.`)
  }
  return value
}

/** URL d'image (extension autorisée ou data URI), limitée en longueur. */
export function validateImageUrl(value: unknown): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw badRequest('Le champ « imageUrl » est obligatoire et doit être une chaîne non vide.')
  }
  const url = value.trim()
  if (url.length > MAX_IMAGE_URL_LENGTH) {
    throw badRequest(`Le champ « imageUrl » dépasse ${MAX_IMAGE_URL_LENGTH} caractères.`)
  }
  if (url.startsWith('data:image/')) return url
  const path = url.split(/[?#]/)[0]
  if (!ALLOWED_IMAGE_EXTENSIONS.test(path)) {
    throw badRequest('Le champ « imageUrl » doit pointer vers une image (jpg, jpeg, png, gif, webp).')
  }
  return url
}

/** Extrait et valide un identifiant de paramètre d'URL (entier positif). */
export function parseIdParam(raw: string): number {
  const id = Number(raw)
  if (!Number.isInteger(id) || id <= 0) {
    throw badRequest('L\u2019identifiant doit être un entier positif.')
  }
  return id
}
