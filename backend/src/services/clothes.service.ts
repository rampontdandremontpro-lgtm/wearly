import type { ClothingPresenter } from '../../../shared'
import { DEMO_USER_ID } from '../config/constants'
import { conflict, notFound, unprocessable } from '../middlewares/AppError'
import * as categoriesRepository from '../repositories/categories.repository'
import * as brandsRepository from '../repositories/brands.repository'
import * as colorsRepository from '../repositories/colors.repository'
import * as clothesRepository from '../repositories/clothes.repository'
import { parseCreateClothingInput, parseUpdateClothingInput } from '../validators/clothing.validator'

// ---------------------------------------------------------------------------
// Vérification des références (existence en base).
// ---------------------------------------------------------------------------

async function assertCategoryExists(categoryId: number): Promise<void> {
  if (!(await categoriesRepository.exists(categoryId))) {
    throw unprocessable('Catégorie inexistante.', { categoryId: `La catégorie ${categoryId} n'existe pas.` })
  }
}

async function assertBrandExists(brandId: number): Promise<void> {
  if (!(await brandsRepository.exists(brandId))) {
    throw unprocessable('Marque inexistante.', { brandId: `La marque ${brandId} n'existe pas.` })
  }
}

async function assertColorsExist(colorIds: number[]): Promise<void> {
  const existing = await colorsRepository.findExisting(colorIds)
  const missing = colorIds.filter((id) => !existing.includes(id))
  if (missing.length > 0) {
    throw unprocessable('Couleur(s) inexistante(s).', { colorIds: `Couleurs inconnues : ${missing.join(', ')}` })
  }
}

// ---------------------------------------------------------------------------
// Règles métier / orchestration.
// ---------------------------------------------------------------------------

/** Liste les vêtements du compte de démonstration (filtre optionnel par catégorie). */
export async function list(categoryId?: number): Promise<ClothingPresenter[]> {
  return clothesRepository.findAll(categoryId)
}

/**
 * Retourne un vêtement du compte de démonstration.
 *
 * @param id  Identifiant du vêtement.
 * @returns   Le vêtement complet (avec ses couleurs).
 * @throws    `AppError` 404 si le vêtement n'existe pas.
 */
export async function getById(id: number): Promise<ClothingPresenter> {
  const clothing = await clothesRepository.findById(id)
  if (!clothing) throw notFound('Vêtement introuvable.')
  return clothing
}

/**
 * Crée un vêtement (validation à l'exécution puis vérification des références).
 *
 * @param body  Corps HTTP non typé (`unknown`), validé en `CreateClothingInput`.
 * @returns     Le vêtement créé (avec ses couleurs).
 * @throws      `AppError` 400 (champs invalides) ou 422 (référence inexistante).
 */
export async function create(body: unknown): Promise<ClothingPresenter> {
  const data = await parseCreateClothingInput(body)

  await assertCategoryExists(data.categoryId)
  if (data.brandId !== undefined && data.brandId !== null) await assertBrandExists(data.brandId)
  await assertColorsExist(data.colorIds)

  const id = await clothesRepository.create(data, DEMO_USER_ID)
  const created = await clothesRepository.findById(id)
  if (!created) throw new Error('Impossible de relire le vêtement créé.')
  return created
}

/**
 * Modifie partiellement un vêtement (seuls les champs fournis sont modifiés).
 *
 * @param id    Identifiant du vêtement.
 * @param body  Corps HTTP non typé, validé en `UpdateClothingInput`.
 * @returns     Le vêtement modifié.
 * @throws      `AppError` 400, 404 ou 422.
 */
export async function update(id: number, body: unknown): Promise<ClothingPresenter> {
  const data = await parseUpdateClothingInput(body)

  if (!(await clothesRepository.findById(id))) throw notFound('Vêtement introuvable.')

  if (data.categoryId !== undefined) await assertCategoryExists(data.categoryId)
  if (data.brandId !== undefined && data.brandId !== null) await assertBrandExists(data.brandId)
  if (data.colorIds !== undefined) await assertColorsExist(data.colorIds)

  const updated = await clothesRepository.update(id, data, DEMO_USER_ID)
  if (!updated) throw notFound('Vêtement introuvable.')

  const result = await clothesRepository.findById(id)
  if (!result) throw new Error('Impossible de relire le vêtement modifié.')
  return result
}

/**
 * Supprime un vêtement.
 *
 * @param id  Identifiant du vêtement.
 * @returns   Rien (204).
 * @throws    `AppError` 404 si introuvable, ou 409 si la suppression viderait une tenue.
 */
export async function remove(id: number): Promise<void> {
  const result = await clothesRepository.remove(id, DEMO_USER_ID)
  if (result.ok) return
  if (result.reason === 'not_found') throw notFound('Vêtement introuvable.')
  throw conflict('Suppression impossible : ce vêtement est le seul composant d\u2019une tenue.')
}
