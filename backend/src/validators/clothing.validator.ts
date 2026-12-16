import type { ClothingFilterInput, CreateClothingInput, UpdateClothingInput } from '../../../shared'
import { badRequest, unprocessable } from '../middlewares/AppError'
import {
  isRecord,
  requireNonEmptyString,
  parsePositiveInt,
  validateImageUrl,
  MAX_NAME_LENGTH,
  MAX_SIZE_LENGTH,
} from './helpers'

/**
 * Validation à l'exécution des entrées « vêtement ».
 *
 * Les données arrivent du réseau sous forme JSON non typé (`unknown`). On vérifie ici
 * les types, les champs autorisés, les longueurs, les identifiants et les valeurs
 * nullables. `Omit`/`Partial`/`Pick` (types) ne suffisent pas : rien ne garantit la
 * forme d'un JSON au runtime.
 */

/** Champs reconnus pour la modification partielle d'un vêtement. */
const CLOTHING_FIELDS = new Set(['name', 'categoryId', 'brandId', 'imageUrl', 'size', 'isFavorite', 'colorIds'])

/** Tableau non vide d'entiers positifs, sans doublon. */
function parseColorIds(value: unknown): number[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw badRequest('Le champ « colorIds » est obligatoire et doit contenir au moins une couleur.')
  }
  const ids = value.map((v) => parsePositiveInt(v, 'colorIds'))
  if (new Set(ids).size !== ids.length) {
    throw unprocessable('Les couleurs associées doivent être uniques.', {
      colorIds: 'Aucune couleur en double n\u2019est autorisée.',
    })
  }
  return ids
}

/** Valide et transforme le corps d'une création de vêtement. */
export function parseCreateClothingInput(body: unknown): CreateClothingInput {
  if (!isRecord(body)) throw badRequest('Le corps de la requête doit être un objet JSON.')

  const name = requireNonEmptyString(body.name, 'name', MAX_NAME_LENGTH)
  const categoryId = parsePositiveInt(body.categoryId, 'categoryId')
  const imageUrl = validateImageUrl(body.imageUrl)
  const colorIds = parseColorIds(body.colorIds)

  let brandId: number | null | undefined
  if (body.brandId !== undefined && body.brandId !== null) {
    brandId = parsePositiveInt(body.brandId, 'brandId')
  }

  let size: string | null | undefined
  if (body.size !== undefined && body.size !== null) {
    size = requireNonEmptyString(body.size, 'size', MAX_SIZE_LENGTH)
  }

  let isFavorite: boolean | undefined
  if (body.isFavorite !== undefined) {
    if (typeof body.isFavorite !== 'boolean') throw badRequest('Le champ « isFavorite » doit être un booléen.')
    isFavorite = body.isFavorite
  }

  return {
    name,
    categoryId,
    imageUrl,
    colorIds,
    ...(brandId !== undefined ? { brandId } : {}),
    ...(size !== undefined ? { size } : {}),
    ...(isFavorite !== undefined ? { isFavorite } : {}),
  }
}

/** Valide et transforme le corps d'une modification partielle de vêtement. */
export function parseUpdateClothingInput(body: unknown): UpdateClothingInput {
  if (!isRecord(body)) throw badRequest('Le corps de la requête doit être un objet JSON.')

  const keys = Object.keys(body)
  if (keys.length === 0) throw badRequest('Le corps de la requête ne doit pas être vide.')
  if (!keys.some((key) => CLOTHING_FIELDS.has(key))) {
    throw badRequest('Aucun champ reconnu dans la requête.')
  }

  const data: UpdateClothingInput = {}

  if (body.name !== undefined) data.name = requireNonEmptyString(body.name, 'name', MAX_NAME_LENGTH)
  if (body.categoryId !== undefined) data.categoryId = parsePositiveInt(body.categoryId, 'categoryId')
  if (body.imageUrl !== undefined) data.imageUrl = validateImageUrl(body.imageUrl)
  if (body.colorIds !== undefined) data.colorIds = parseColorIds(body.colorIds)

  if (body.brandId !== undefined) {
    data.brandId = body.brandId === null ? null : parsePositiveInt(body.brandId, 'brandId')
  }
  if (body.size !== undefined) {
    if (body.size !== null && typeof body.size !== 'string') {
      throw badRequest('Le champ « size » doit être une chaîne ou null.')
    }
    if (typeof body.size === 'string' && body.size.length > MAX_SIZE_LENGTH) {
      throw badRequest(`Le champ « size » dépasse ${MAX_SIZE_LENGTH} caractères.`)
    }
    data.size = body.size as string | null
  }
  if (body.isFavorite !== undefined) {
    if (typeof body.isFavorite !== 'boolean') throw badRequest('Le champ « isFavorite » doit être un booléen.')
    data.isFavorite = body.isFavorite
  }

  return data
}

/** Valide le filtre de liste des vêtements (paramètre de requête `categoryId`). */
export function parseClothingFilterInput(query: Record<string, unknown>): ClothingFilterInput {
  const filter: ClothingFilterInput = {}
  if (query.categoryId !== undefined) {
    const value = Number(query.categoryId)
    if (!Number.isInteger(value) || value <= 0) {
      throw badRequest('Le paramètre « categoryId » doit être un entier positif.')
    }
    filter.categoryId = value
  }
  return filter
}
