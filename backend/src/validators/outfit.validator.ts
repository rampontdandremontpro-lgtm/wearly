import { plainToInstance } from 'class-transformer'
import type { CreateOutfitInput, UpdateOutfitInput } from '../../../shared'
import { badRequest } from '../middlewares/AppError'
import { CreateOutfitInputDto, UpdateOutfitInputDto } from '../inputs/outfit.input'
import { isRecord, validateInput } from './helpers'

/**
 * Validation à l'exécution des entrées « tenue ».
 * Les données HTTP sont traitées comme `unknown`, transformées via `plainToInstance`
 * puis validées via `validate()` de class-validator.
 */

/** Champs reconnus pour la modification partielle d'une tenue. */
const OUTFIT_FIELDS = new Set(['name', 'description', 'clothingIds'])

/**
 * Valide et transforme le corps d'une création de tenue.
 *
 * @param body  Corps HTTP (`unknown`).
 * @returns     Un `CreateOutfitInput` validé.
 * @throws      `AppError` 400 (structure) ou 422 (vêtements en double).
 */
export async function parseCreateOutfitInput(body: unknown): Promise<CreateOutfitInput> {
  if (!isRecord(body)) throw badRequest('Le corps de la requête doit être un objet JSON.')
  const dto = plainToInstance(CreateOutfitInputDto, body)
  await validateInput(dto)
  return dto
}

/**
 * Valide et transforme le corps d'une modification partielle de tenue.
 *
 * @param body  Corps HTTP (`unknown`).
 * @returns     Un `UpdateOutfitInput` validé.
 * @throws      `AppError` 400 (structure, corps vide ou aucun champ reconnu) ou 422.
 */
export async function parseUpdateOutfitInput(body: unknown): Promise<UpdateOutfitInput> {
  if (!isRecord(body)) throw badRequest('Le corps de la requête doit être un objet JSON.')

  const keys = Object.keys(body)
  if (keys.length === 0) throw badRequest('Le corps de la requête ne doit pas être vide.')
  if (!keys.some((key) => OUTFIT_FIELDS.has(key))) {
    throw badRequest('Aucun champ reconnu dans la requête.')
  }

  const dto = plainToInstance(UpdateOutfitInputDto, body)
  await validateInput(dto)
  return dto
}
