import type { EntityManager } from 'typeorm'
import { requireDataSource } from '../config/data-source'
import { DEMO_USER_ID } from '../config/constants'
import { User } from '../entities/User'
import { Clothing } from '../entities/Clothing'
import { ClothingColor } from '../entities/ClothingColor'
import { OutfitClothing } from '../entities/OutfitClothing'
import type { Color as ColorDTO, ClothingWithColors, CreateClothing, UpdateClothing } from '../../../shared/types/index'

/** Résultat d'une suppression : succès ou raison de refus. */
export type RemoveClothingResult =
  | { ok: true }
  | { ok: false; reason: 'not_found' | 'would_empty_outfit' }

/**
 * Verrou transactionnel sur le propriétaire (ligne `users`).
 *
 * C'est le point de sérialisation commun à toutes les mutations du dressing :
 * toute opération d'écriture (vêtement, et plus tard tenue) commence par
 * verrouiller la ligne du compte de démonstration (`SELECT … FOR UPDATE`).
 * Cela garantit qu'aucune suppression concurrente ne puisse vider une tenue.
 */
async function lockOwner(manager: EntityManager, userId: number): Promise<void> {
  await manager
    .getRepository(User)
    .createQueryBuilder('user')
    .setLock('pessimistic_write')
    .where('user.id = :userId', { userId })
    .getOne()
}

/** Convertit une entité `Clothing` (et ses couleurs) en DTO partagé. */
function toDTO(clothing: Clothing, colors: ColorDTO[]): ClothingWithColors {
  return {
    id: clothing.id,
    userId: clothing.userId,
    categoryId: clothing.categoryId,
    brandId: clothing.brandId,
    name: clothing.name,
    imageUrl: clothing.imageUrl,
    size: clothing.size,
    isFavorite: clothing.isFavorite,
    colors,
  }
}

/** Extrait les couleurs d'un vêtement chargé via la relation `clothingColors.color`. */
function colorsOf(clothing: Clothing): ColorDTO[] {
  return clothing.clothingColors
    .map((cc) => ({ id: cc.color.id, name: cc.color.name, hexCode: cc.color.hexCode }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

/** Insère en bloc les associations vêtement ↔ couleurs. */
async function insertColors(manager: EntityManager, clothingId: number, colorIds: number[]): Promise<void> {
  await manager.getRepository(ClothingColor).insert(colorIds.map((colorId) => ({ clothingId, colorId })))
}

/** Liste les vêtements du compte de démonstration (filtre optionnel par catégorie). */
export async function findAll(categoryId?: number): Promise<ClothingWithColors[]> {
  const clothings = await requireDataSource().getRepository(Clothing).find({
    where: { userId: DEMO_USER_ID, ...(categoryId !== undefined ? { categoryId } : {}) },
    relations: { clothingColors: { color: true } },
    order: { id: 'DESC' },
  })
  return clothings.map((c) => toDTO(c, colorsOf(c)))
}

/** Retourne un vêtement (avec ses couleurs) ou `null` s'il n'existe pas. */
export async function findById(id: number): Promise<ClothingWithColors | null> {
  const clothing = await requireDataSource().getRepository(Clothing).findOne({
    where: { id, userId: DEMO_USER_ID },
    relations: { clothingColors: { color: true } },
  })
  if (!clothing) return null
  return toDTO(clothing, colorsOf(clothing))
}

/** Crée un vêtement et ses couleurs dans une transaction. Retourne l'identifiant. */
export async function create(data: CreateClothing, userId: number): Promise<number> {
  return requireDataSource().transaction(async (manager) => {
    await lockOwner(manager, userId)

    const saved = await manager.getRepository(Clothing).save(
      manager.getRepository(Clothing).create({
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
 * Retourne `false` si le vêtement n'existe pas (ou n'appartient pas au compte).
 */
export async function update(id: number, data: UpdateClothing, userId: number): Promise<boolean> {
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
 * - `not_found`          : vêtement inexistant ou mauvais propriétaire ;
 * - `would_empty_outfit` : le vêtement est le seul d'une tenue (conflit 409) ;
 * - `ok`                 : suppression effectuée.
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

    // Détecte les tenues qui ne contiendraient plus qu'aucun vêtement.
    // Self-join : oc1 = liens de CE vêtement, oc2 = tous les liens des tenues concernées.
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
