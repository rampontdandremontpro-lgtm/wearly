import type { OutfitPresenter } from '../../../shared'
import { DEMO_USER_ID } from '../config/constants'
import { notFound, unprocessable } from '../middlewares/AppError'
import * as outfitsRepository from '../repositories/outfits.repository'
import { parseCreateOutfitInput, parseUpdateOutfitInput } from '../validators/outfit.validator'

/** Lève une 422 pour des identifiants de vêtements inexistants ou non possédés. */
function invalidClothingsError(missing: number[]): never {
  throw unprocessable('Vêtement(s) inexistant(s) ou ne vous appartenant pas.', {
    clothingIds: `Identifiants inconnus : ${missing.join(', ')}`,
  })
}

/**
 * Liste les tenues du compte de démonstration.
 *
 * @returns Les tenues triées par création décroissante.
 */
export async function list(): Promise<OutfitPresenter[]> {
  return outfitsRepository.findAll()
}

/**
 * Retourne une tenue complète (avec vêtements et couleurs).
 *
 * @param id  Identifiant de la tenue.
 * @returns   La tenue.
 * @throws    `AppError` 404 si la tenue n'existe pas.
 */
export async function getById(id: number): Promise<OutfitPresenter> {
  const outfit = await outfitsRepository.findById(id)
  if (!outfit) throw notFound('Tenue introuvable.')
  return outfit
}

/**
 * Crée une tenue (validation puis vérification des vêtements).
 *
 * @param body  Corps HTTP non typé (`unknown`), validé en `CreateOutfitInput`.
 * @returns     La tenue créée.
 * @throws      `AppError` 400 (champs invalides) ou 422 (vêtement inexistant/non possédé).
 */
export async function create(body: unknown): Promise<OutfitPresenter> {
  const data = await parseCreateOutfitInput(body)

  const result = await outfitsRepository.create(data, DEMO_USER_ID)
  if (!result.ok) invalidClothingsError(result.missing)

  const created = await outfitsRepository.findById(result.id)
  if (!created) throw new Error('Impossible de relire la tenue créée.')
  return created
}

/**
 * Modifie partiellement une tenue (seuls les champs fournis sont modifiés).
 *
 * @param id    Identifiant de la tenue.
 * @param body  Corps HTTP non typé, validé en `UpdateOutfitInput`.
 * @returns     La tenue modifiée.
 * @throws      `AppError` 400, 404 ou 422.
 */
export async function update(id: number, body: unknown): Promise<OutfitPresenter> {
  const data = await parseUpdateOutfitInput(body)

  const result = await outfitsRepository.update(id, data, DEMO_USER_ID)
  if (!result.ok) {
    if (result.reason === 'not_found') throw notFound('Tenue introuvable.')
    invalidClothingsError(result.missing)
  }

  const updated = await outfitsRepository.findById(id)
  if (!updated) throw new Error('Impossible de relire la tenue modifiée.')
  return updated
}

/**
 * Supprime une tenue (les vêtements associés sont conservés).
 *
 * @param id  Identifiant de la tenue.
 * @returns   Rien (204).
 * @throws    `AppError` 404 si la tenue n'existe pas.
 */
export async function remove(id: number): Promise<void> {
  const result = await outfitsRepository.remove(id, DEMO_USER_ID)
  if (!result.ok) throw notFound('Tenue introuvable.')
}
