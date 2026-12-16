import type { EntityManager } from 'typeorm'
import { In } from 'typeorm'
import { requireDataSource } from '../config/data-source'
import { DEMO_USER_ID } from '../config/constants'
import { Outfit } from '../entities/Outfit'
import { OutfitClothing } from '../entities/OutfitClothing'
import { Clothing } from '../entities/Clothing'
import type { CreateOutfitInput, OutfitPresenter, UpdateOutfitInput } from '../../../shared'
import { toOutfitPresenter } from '../mappers/outfit.mapper'
import { lockOwner } from './locking'

/** Résultat de création : succès (id) ou vêtements invalides (identifiants manquants). */
export type CreateOutfitResult =
  | { ok: true; id: number }
  | { ok: false; reason: 'invalid_clothings'; missing: number[] }

/** Résultat de modification. */
export type UpdateOutfitResult =
  | { ok: true }
  | { ok: false; reason: 'not_found' }
  | { ok: false; reason: 'invalid_clothings'; missing: number[] }

/** Résultat de suppression. */
export type RemoveOutfitResult = { ok: true } | { ok: false; reason: 'not_found' }

/** Relations à charger pour construire un `OutfitPresenter` complet. */
const OUTFIT_RELATIONS = {
  outfitClothes: {
    clothing: {
      clothingColors: {
        color: true,
      },
    },
  },
} as const

/**
 * Vérifie (dans la transaction, après verrou du propriétaire) que tous les
 * identifiants de vêtements existent et appartiennent à l'utilisateur, en
 * posant un verrou pessimiste dessus. Retourne les identifiants manquants.
 */
async function findMissingClothings(manager: EntityManager, clothingIds: number[], userId: number): Promise<number[]> {
  const clothings = await manager.getRepository(Clothing).find({
    where: { id: In(clothingIds), userId },
    lock: { mode: 'pessimistic_write' },
  })
  const foundIds = new Set(clothings.map((c) => c.id))
  return clothingIds.filter((id) => !foundIds.has(id))
}

/** Insère les associations tenue ↔ vêtements (une requête multi-lignes). */
async function insertOutfitClothings(manager: EntityManager, outfitId: number, clothingIds: number[]): Promise<void> {
  await manager
    .getRepository(OutfitClothing)
    .insert(clothingIds.map((clothingId) => ({ outfitId, clothingId })))
}

/** Liste les tenues du compte de démonstration, triées par création décroissante. */
export async function findAll(): Promise<OutfitPresenter[]> {
  const outfits = await requireDataSource().getRepository(Outfit).find({
    where: { userId: DEMO_USER_ID },
    relations: OUTFIT_RELATIONS,
    order: { createdAt: 'DESC', id: 'DESC' },
  })
  return outfits.map(toOutfitPresenter)
}

/** Retourne une tenue complète (vêtements + couleurs) ou `null`. */
export async function findById(id: number): Promise<OutfitPresenter | null> {
  const outfit = await requireDataSource().getRepository(Outfit).findOne({
    where: { id, userId: DEMO_USER_ID },
    relations: OUTFIT_RELATIONS,
  })
  if (!outfit) return null
  return toOutfitPresenter(outfit)
}

/** Crée une tenue et ses associations dans une transaction. */
export async function create(data: CreateOutfitInput, userId: number): Promise<CreateOutfitResult> {
  return requireDataSource().transaction(async (manager) => {
    await lockOwner(manager, userId)

    const missing = await findMissingClothings(manager, data.clothingIds, userId)
    if (missing.length > 0) return { ok: false, reason: 'invalid_clothings', missing }

    const saved = await manager.getRepository(Outfit).save(
      manager.getRepository(Outfit).create({
        userId,
        name: data.name,
        description: data.description ?? null,
      }),
    )
    await insertOutfitClothings(manager, saved.id, data.clothingIds)
    return { ok: true, id: saved.id }
  })
}

/**
 * Modifie partiellement une tenue (et remplace ses vêtements si `clothingIds`).
 * En cas d'échec, l'état précédent est intégralement conservé (rollback).
 */
export async function update(id: number, data: UpdateOutfitInput, userId: number): Promise<UpdateOutfitResult> {
  return requireDataSource().transaction(async (manager) => {
    await lockOwner(manager, userId)

    const outfitRepo = manager.getRepository(Outfit)
    const existing = await outfitRepo.findOne({
      where: { id, userId },
      lock: { mode: 'pessimistic_write' },
    })
    if (!existing) return { ok: false, reason: 'not_found' }

    if (data.clothingIds !== undefined) {
      const missing = await findMissingClothings(manager, data.clothingIds, userId)
      if (missing.length > 0) return { ok: false, reason: 'invalid_clothings', missing }
    }

    const partial: Partial<Outfit> = {}
    if (data.name !== undefined) partial.name = data.name
    if (data.description !== undefined) partial.description = data.description
    if (Object.keys(partial).length > 0) {
      await outfitRepo.update(id, partial)
    }

    if (data.clothingIds !== undefined) {
      await manager.getRepository(OutfitClothing).delete({ outfitId: id })
      await insertOutfitClothings(manager, id, data.clothingIds)
    }

    return { ok: true }
  })
}

/**
 * Supprime une tenue et ses associations (cascade SQL), sans jamais supprimer
 * les vêtements associés.
 */
export async function remove(id: number, userId: number): Promise<RemoveOutfitResult> {
  return requireDataSource().transaction(async (manager) => {
    await lockOwner(manager, userId)

    const existing = await manager.getRepository(Outfit).findOne({
      where: { id, userId },
      lock: { mode: 'pessimistic_write' },
    })
    if (!existing) return { ok: false, reason: 'not_found' }

    // La FK `outfit_clothes.outfit_id` est en ON DELETE CASCADE : les associations
    // sont supprimées, mais pas les vêtements.
    await manager.getRepository(Outfit).delete(id)
    return { ok: true }
  })
}
