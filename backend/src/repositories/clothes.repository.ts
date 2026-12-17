import type { EntityManager } from 'typeorm'
import { requireDataSource } from '../config/data-source'
import { DEMO_USER_ID } from '../config/constants'
import { Clothing } from '../entities/Clothing'
import { ClothingColor } from '../entities/ClothingColor'
import { OutfitClothing } from '../entities/OutfitClothing'
import type { ClothingPresenter, CreateClothingInput, UpdateClothingInput } from '../../../shared'
import { toClothingPresenter } from '../mappers/clothing.mapper'
import { lockOwner } from './locking'

/** Résultat d'une suppression : succès ou raison de refus. */
export type RemoveClothingResult =
  | { ok: true }
  | { ok: false; reason: 'not_found' | 'would_empty_outfit' }

/** Insère en bloc les associations vêtement ↔ couleurs. */
async function insertColors(manager: EntityManager, clothingId: number, colorIds: number[]): Promise<void> {
  await manager.getRepository(ClothingColor).insert(colorIds.map((colorId) => ({ clothingId, colorId })))
}

/** Liste les vêtements du compte de démonstration (filtre optionnel par catégorie). */
export async function findAll(categoryId?: number): Promise<ClothingPresenter[]> {
  const clothings = await requireDataSource().getRepository(Clothing).find({
    where: { userId: DEMO_USER_ID, ...(categoryId !== undefined ? { categoryId } : {}) },
    relations: { clothingColors: { color: true } },
    order: { id: 'DESC' },
  })
  return clothings.map(toClothingPresenter)
}

/** Retourne un vêtement (avec ses couleurs) ou `null` s'il n'existe pas. */
export async function findById(id: number): Promise<ClothingPresenter | null> {
  const clothing = await requireDataSource().getRepository(Clothing).findOne({
    where: { id, userId: DEMO_USER_ID },
    relations: { clothingColors: { color: true } },
  })
  if (!clothing) return null
  return toClothingPresenter(clothing)
}

/**
 * Crée un vêtement et ses couleurs dans une transaction.
 *
 * @param data    Données validées (`CreateClothingInput`).
 * @param userId  Identifiant du propriétaire (compte de démonstration).
 * @returns       L'identifiant du vêtement créé.
 */
export async function create(data: CreateClothingInput, userId: number): Promise<number> {
  return requireDataSource().transaction(async (manager) => {
    await lockOwner(manager, userId)

    const clothingRepo = manager.getRepository(Clothing)
    const saved = await clothingRepo.save(
      clothingRepo.create({
        userId,
        categoryId: data.categoryId,
        brandId: data.brandId ?? null,
        name: data.name,
        imageUrl: data.imageUrl,
        size: data.size ?? null,
        isFavorite: data.isFavorite ?? false,
      }),
    )

    await insertColors(manager, saved.id, data.colorIds)
    return saved.id
  })
}

/**
 * Modifie partiellement un vêtement (et remplace ses couleurs si `colorIds`).
 *
 * @param id      Identifiant du vêtement.
 * @param data    Champs à modifier (`UpdateClothingInput`).
 * @param userId  Identifiant du propriétaire.
 * @returns       `true` si modifié, `false` si le vêtement n'existe pas (ou mauvais propriétaire).
 */
export async function update(id: number, data: UpdateClothingInput, userId: number): Promise<boolean> {
  return requireDataSource().transaction(async (manager) => {
    await lockOwner(manager, userId)

    const clothingRepo = manager.getRepository(Clothing)
    const existing = await clothingRepo.findOne({
      where: { id, userId },
      lock: { mode: 'pessimistic_write' },
    })
    if (!existing) return false

    const partial: Partial<Clothing> = {}
    if (data.categoryId !== undefined) partial.categoryId = data.categoryId
    if (data.brandId !== undefined) partial.brandId = data.brandId
    if (data.name !== undefined) partial.name = data.name
    if (data.imageUrl !== undefined) partial.imageUrl = data.imageUrl
    if (data.size !== undefined) partial.size = data.size
    if (data.isFavorite !== undefined) partial.isFavorite = data.isFavorite

    if (Object.keys(partial).length > 0) {
      await clothingRepo.update(id, partial)
    }

    if (data.colorIds !== undefined) {
      await manager.getRepository(ClothingColor).delete({ clothingId: id })
      await insertColors(manager, id, data.colorIds)
    }

    return true
  })
}

/**
 * Supprime un vêtement dans une transaction, sans jamais laisser une tenue vide.
 *
 * @param id      Identifiant du vêtement.
 * @param userId  Identifiant du propriétaire.
 * @returns       `{ ok: true }` si supprimé, sinon `reason: 'not_found'` ou `'would_empty_outfit'`.
 */
export async function remove(id: number, userId: number): Promise<RemoveClothingResult> {
  return requireDataSource().transaction(async (manager) => {
    await lockOwner(manager, userId)

    const clothingRepo = manager.getRepository(Clothing)
    const existing = await clothingRepo.findOne({
      where: { id, userId },
      lock: { mode: 'pessimistic_write' },
    })
    if (!existing) return { ok: false, reason: 'not_found' }

    // Détecte les tenues qui ne contiendraient plus qu'aucun vêtement (self-join).
    const wouldEmpty = await manager
      .createQueryBuilder()
      .select('oc2.outfit_id', 'outfitId')
      .from(OutfitClothing, 'oc1')
      .innerJoin(OutfitClothing, 'oc2', 'oc2.outfit_id = oc1.outfit_id')
      .where('oc1.clothes_id = :clothingId', { clothingId: id })
      .groupBy('oc2.outfit_id')
      .having('COUNT(*) = 1')
      .getRawMany<{ outfitId: number }>()

    if (wouldEmpty.length > 0) return { ok: false, reason: 'would_empty_outfit' }

    await clothingRepo.delete(id)
    return { ok: true }
  })
}
