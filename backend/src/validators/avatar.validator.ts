import { plainToInstance } from 'class-transformer'
import type { CreateAvatarInput, UpdateAvatarInput } from '../../../shared'
import { badRequest } from '../middlewares/AppError'
import { CreateAvatarInputDto, UpdateAvatarInputDto } from '../inputs/avatar.input'
import { isRecord, validateInput } from './helpers'

/** Champs reconnus pour la modification partielle d'un avatar. */
const AVATAR_FIELDS = new Set(['baseModel', 'morphology', 'skinColor'])

/**
 * Valide et transforme le corps d'une création d'avatar.
 *
 * @param body  Corps HTTP (`unknown`).
 * @returns     Un `CreateAvatarInput` validé.
 * @throws      `AppError` 400 si le corps n'est pas un objet JSON ou si un champ est invalide.
 */
export async function parseCreateAvatarInput(body: unknown): Promise<CreateAvatarInput> {
  if (!isRecord(body)) throw badRequest('Le corps de la requête doit être un objet JSON.')
  const dto = plainToInstance(CreateAvatarInputDto, body)
  await validateInput(dto)
  return dto
}

/**
 * Valide et transforme le corps d'une modification partielle d'avatar.
 *
 * @param body  Corps HTTP (`unknown`).
 * @returns     Un `UpdateAvatarInput` validé.
 * @throws      `AppError` 400 (structure, corps vide ou aucun champ reconnu).
 */
export async function parseUpdateAvatarInput(body: unknown): Promise<UpdateAvatarInput> {
  if (!isRecord(body)) throw badRequest('Le corps de la requête doit être un objet JSON.')

  const keys = Object.keys(body)
  if (keys.length === 0) throw badRequest('Le corps de la requête ne doit pas être vide.')
  if (!keys.some((key) => AVATAR_FIELDS.has(key))) {
    throw badRequest('Aucun champ reconnu dans la requête.')
  }

  const dto = plainToInstance(UpdateAvatarInputDto, body)
  await validateInput(dto)
  return dto
}
