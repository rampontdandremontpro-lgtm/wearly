import { plainToInstance } from 'class-transformer'
import type { ClothingFilterInput, CreateClothingInput, UpdateClothingInput } from '../../../shared'
import { badRequest } from '../middlewares/AppError'
import { CreateClothingInputDto, UpdateClothingInputDto } from '../inputs/clothing.input'
import { isRecord, validateInput } from './helpers'

/**
 * Validation à l'exécution des entrées « vêtement ».
 *
 * Les données arrivent du réseau sous forme JSON non typé (`unknown`). On les
 * transforme via `plainToInstance` puis on les valide via `validate()` de
 * class-validator. `Omit`/`Partial`/`Pick` (types) ne suffisent pas : rien ne
 * garantit la forme d'un JSON au runtime.
 */

/** Champs reconnus pour la modification partielle d'un vêtement. */
const CLOTHING_FIELDS = new Set(['name', 'categoryId', 'brandId', 'imageUrl', 'size', 'isFavorite', 'colorIds'])

/**
 * Valide et transforme le corps d'une création de vêtement.
 *
 * @param body  Corps HTTP (`unknown`).
 * @returns     Un `CreateClothingInput` validé.
 * @throws      `AppError` 400 (structure) ou 422 (couleurs en double).
 */
export async function parseCreateClothingInput(body: unknown): Promise<CreateClothingInput> {
  if (!isRecord(body)) throw badRequest('Le corps de la requête doit être un objet JSON.')
  const dto = plainToInstance(CreateClothingInputDto, body)
  await validateInput(dto)
  return dto
}

/**
 * Valide et transforme le corps d'une modification partielle de vêtement.
 *
 * @param body  Corps HTTP (`unknown`).
 * @returns     Un `UpdateClothingInput` validé.
 * @throws      `AppError` 400 (structure, corps vide ou aucun champ reconnu) ou 422.
 */
export async function parseUpdateClothingInput(body: unknown): Promise<UpdateClothingInput> {
  if (!isRecord(body)) throw badRequest('Le corps de la requête doit être un objet JSON.')

  const keys = Object.keys(body)
  if (keys.length === 0) throw badRequest('Le corps de la requête ne doit pas être vide.')
  if (!keys.some((key) => CLOTHING_FIELDS.has(key))) {
    throw badRequest('Aucun champ reconnu dans la requête.')
  }

  const dto = plainToInstance(UpdateClothingInputDto, body)
  await validateInput(dto)
  return dto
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
