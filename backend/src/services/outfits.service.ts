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

/** Liste les tenues du compte de démonstration. */
export async function list(): Promise<OutfitPresenter[]> {
  return outfitsRepository.findAll()
}

/** Retourne une tenue complète ou lève une 404. */
export async function getById(id: number): Promise<OutfitPresenter> {
  const outfit = await outfitsRepository.findById(id)
  if (!outfit) throw notFound('Tenue introuvable.')
  return outfit
}

/** Crée une tenue après validation et vérification des vêtements. */
export async function create(body: unknown): Promise<OutfitPresenter> {
  const data = parseCreateOutfitInput(body)

  const result = await outfitsRepository.create(data, DEMO_USER_ID)
  if (!result.ok) invalidClothingsError(result.missing)

  const created = await outfitsRepository.findById(result.id)
  if (!created) throw new Error('Impossible de relire la tenue créée.')
  return created
}

/** Modifie partiellement une tenue après validation et vérification des vêtements. */
export async function update(id: number, body: unknown): Promise<OutfitPresenter> {
  const data = parseUpdateOutfitInput(body)

  const result = await outfitsRepository.update(id, data, DEMO_USER_ID)
  if (!result.ok) {
    if (result.reason === 'not_found') throw notFound('Tenue introuvable.')
    invalidClothingsError(result.missing)
  }

  const updated = await outfitsRepository.findById(id)
  if (!updated) throw new Error('Impossible de relire la tenue modifiée.')
  return updated
}

/** Supprime une tenue (les vêtements associés sont conservés). */
export async function remove(id: number): Promise<void> {
  const result = await outfitsRepository.remove(id, DEMO_USER_ID)
  if (!result.ok) throw notFound('Tenue introuvable.')
}
