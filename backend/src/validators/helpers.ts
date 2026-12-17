import { validate, type ValidationError } from 'class-validator'
import { badRequest, unprocessable } from '../middlewares/AppError'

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

/** Remonte le premier message de contrainte d'une erreur (gère les tableaux imbriqués). */
function firstConstraintMessage(error: ValidationError): string | undefined {
  if (error.constraints) {
    // Priorité aux contrôles de présence (champ manquant / vide).
    if (error.constraints.isDefined) return error.constraints.isDefined
    if (error.constraints.isNotEmpty) return error.constraints.isNotEmpty
    return Object.values(error.constraints)[0]
  }
  for (const child of error.children ?? []) {
    const message = firstConstraintMessage(child)
    if (message) return message
  }
  return undefined
}

/**
 * Valide une instance décorée avec class-validator et convertit les erreurs en `AppError`.
 *
 * @param instance  Instance à valider (produite par `plainToInstance`).
 * @returns         L'instance si elle est valide.
 * @throws          `AppError` 422 si un doublon (`arrayUnique`) est détecté, 400 sinon.
 */
export async function validateInput<T extends object>(instance: T): Promise<T> {
  const errors = await validate(instance, { whitelist: true, forbidNonWhitelisted: false })
  if (errors.length === 0) return instance

  const duplicate = errors.find((error) => error.constraints && 'arrayUnique' in error.constraints)
  if (duplicate) {
    const field = duplicate.property
    const message =
      field === 'colorIds'
        ? 'Les couleurs associées doivent être uniques.'
        : 'Les vêtements d\u2019une tenue doivent être uniques.'
    throw unprocessable(message, { [field]: 'Aucun doublon n\u2019est autorisé.' })
  }

  const details: Record<string, string> = {}
  let message = 'Données invalides.'
  for (const error of errors) {
    const first = firstConstraintMessage(error)
    if (first) {
      details[error.property] = first
      message = first
    }
  }
  throw badRequest(message, details)
}
