import type { CreateOutfitInput, UpdateOutfitInput } from '../../../shared'
import { badRequest, unprocessable } from '../middlewares/AppError'
import { isRecord, requireNonEmptyString, parsePositiveInt, MAX_NAME_LENGTH, MAX_TEXT_BYTES } from './helpers'

/**
 * Validation à l'exécution des entrées « tenue ».
 * Les données HTTP sont traitées comme `unknown` avant validation.
 */

/** Champs reconnus pour la modification partielle d'une tenue. */
const OUTFIT_FIELDS = new Set(['name', 'description', 'clothingIds'])

/** Tableau non vide d'identifiants positifs, sans doublon. */
function parseClothingIds(value: unknown): number[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw badRequest('Le champ « clothingIds » est obligatoire et doit contenir au moins un vêtement.')
  }
  const ids = value.map((v) => parsePositiveInt(v, 'clothingIds'))
  if (new Set(ids).size !== ids.length) {
    throw unprocessable('Les vêtements d\u2019une tenue doivent être uniques.', {
      clothingIds: 'Aucun vêtement en double n\u2019est autorisé.',
    })
  }
  return ids
}

/** Description : facultative, nullable, de type chaîne, limitée à la capacité TEXT (octets). */
function parseDescription(value: unknown): string | null | undefined {
  if (value === undefined || value === null) return value as string | null | undefined
  if (typeof value !== 'string') {
    throw badRequest('Le champ « description » doit être une chaîne ou null.')
  }
  if (Buffer.byteLength(value, 'utf8') > MAX_TEXT_BYTES) {
    throw badRequest(`Le champ « description » dépasse la capacité de la colonne TEXT (${MAX_TEXT_BYTES} octets).`)
  }
  return value
}

/** Valide et transforme le corps d'une création de tenue. */
export function parseCreateOutfitInput(body: unknown): CreateOutfitInput {
  if (!isRecord(body)) throw badRequest('Le corps de la requête doit être un objet JSON.')

  const name = requireNonEmptyString(body.name, 'name', MAX_NAME_LENGTH)
  const clothingIds = parseClothingIds(body.clothingIds)
  const description = parseDescription(body.description)

  return {
    name,
    clothingIds,
    ...(description !== undefined ? { description } : {}),
  }
}

/** Valide et transforme le corps d'une modification partielle de tenue. */
export function parseUpdateOutfitInput(body: unknown): UpdateOutfitInput {
  if (!isRecord(body)) throw badRequest('Le corps de la requête doit être un objet JSON.')

  const keys = Object.keys(body)
  if (keys.length === 0) throw badRequest('Le corps de la requête ne doit pas être vide.')
  if (!keys.some((key) => OUTFIT_FIELDS.has(key))) {
    throw badRequest('Aucun champ reconnu dans la requête.')
  }

  const data: UpdateOutfitInput = {}

  if (body.name !== undefined) data.name = requireNonEmptyString(body.name, 'name', MAX_NAME_LENGTH)
  if (body.description !== undefined) data.description = parseDescription(body.description) as string | null
  if (body.clothingIds !== undefined) data.clothingIds = parseClothingIds(body.clothingIds)

  return data
}
