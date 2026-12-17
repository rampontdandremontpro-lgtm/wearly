import type { EntityManager } from 'typeorm'
import { requireDataSource } from '../config/data-source'
import { Avatar } from '../entities/Avatar'
import { BodyMeasurement } from '../entities/BodyMeasurement'
import type {
  AvatarPresenter,
  BodyMeasurementPresenter,
  CreateAvatarInput,
  PutMeasurementsInput,
  UpdateAvatarInput,
} from '../../../shared'
import { toAvatarPresenter } from '../mappers/avatar.mapper'
import { toBodyMeasurementPresenter } from '../mappers/body-measurement.mapper'
import { lockOwner } from './locking'

/** Résultat de création d'avatar. */
export type CreateAvatarResult = { ok: true; id: number } | { ok: false; reason: 'already_exists' }

/** Résultat de modification d'avatar. */
export type UpdateAvatarResult = { ok: true } | { ok: false; reason: 'not_found' }

/** Résultat de suppression d'avatar. */
export type RemoveAvatarResult = { ok: true } | { ok: false; reason: 'not_found' }

/** Résultat de création/remplacement des mensurations. */
export type PutMeasurementsResult = { ok: true; avatarId: number } | { ok: false; reason: 'avatar_not_found' }

/** Résultat de suppression des mensurations. */
export type RemoveMeasurementsResult =
  | { ok: true }
  | { ok: false; reason: 'avatar_not_found' | 'measurements_not_found' }

/** Convertit un nombre validé en chaîne `DECIMAL(5,2)` explicite (aucun arrondi silencieux). */
function toDecimal(value: number): string {
  return value.toFixed(2)
}

/** Verrouille l'avatar du compte dans une transaction (après le verrou propriétaire). */
async function lockAvatar(manager: EntityManager, userId: number): Promise<Avatar | null> {
  return manager.getRepository(Avatar).findOne({ where: { userId }, lock: { mode: 'pessimistic_write' } })
}

/** Retourne l'avatar de l'utilisateur (présentation) ou `null`. */
export async function findByUser(userId: number): Promise<AvatarPresenter | null> {
  const avatar = await requireDataSource().getRepository(Avatar).findOne({ where: { userId } })
  return avatar ? toAvatarPresenter(avatar) : null
}

/** Retourne les mensurations d'un avatar (présentation) ou `null`. */
export async function findMeasurementsByAvatar(avatarId: number): Promise<BodyMeasurementPresenter | null> {
  const measurement = await requireDataSource().getRepository(BodyMeasurement).findOne({ where: { avatarId } })
  return measurement ? toBodyMeasurementPresenter(measurement) : null
}

/**
 * Crée l'avatar du compte dans une transaction.
 * Le verrou pessimiste sur `users` sérialise les créations concurrentes : la
 * contrainte `UNIQUE(user_id)` ne peut pas être violée (un doublon renvoie 409).
 */
export async function create(data: CreateAvatarInput, userId: number): Promise<CreateAvatarResult> {
  return requireDataSource().transaction(async (manager) => {
    await lockOwner(manager, userId)

    const repo = manager.getRepository(Avatar)
    const existing = await repo.findOne({ where: { userId }, lock: { mode: 'pessimistic_write' } })
    if (existing) return { ok: false, reason: 'already_exists' }

    const saved = await repo.save(
      repo.create({
        userId,
        baseModel: data.baseModel,
        morphology: data.morphology ?? null,
        skinColor: data.skinColor ?? null,
      }),
    )
    return { ok: true, id: saved.id }
  })
}

/** Modifie partiellement l'avatar du compte dans une transaction. */
export async function update(userId: number, data: UpdateAvatarInput): Promise<UpdateAvatarResult> {
  return requireDataSource().transaction(async (manager) => {
    await lockOwner(manager, userId)

    const existing = await lockAvatar(manager, userId)
    if (!existing) return { ok: false, reason: 'not_found' }

    const partial: Partial<Avatar> = {}
    if (data.baseModel !== undefined) partial.baseModel = data.baseModel
    if (data.morphology !== undefined) partial.morphology = data.morphology
    if (data.skinColor !== undefined) partial.skinColor = data.skinColor

    if (Object.keys(partial).length > 0) {
      await manager.getRepository(Avatar).update(existing.id, partial)
    }
    return { ok: true }
  })
}

/**
 * Supprime l'avatar du compte dans une transaction.
 * La FK `body_measurements.avatar_id` est en `ON DELETE CASCADE` : les mensurations
 * sont supprimées avec l'avatar, mais les vêtements et tenues sont conservés.
 */
export async function remove(userId: number): Promise<RemoveAvatarResult> {
  return requireDataSource().transaction(async (manager) => {
    await lockOwner(manager, userId)

    const existing = await lockAvatar(manager, userId)
    if (!existing) return { ok: false, reason: 'not_found' }

    await manager.getRepository(Avatar).delete(existing.id)
    return { ok: true }
  })
}

/**
 * Crée ou remplace intégralement les mensurations de l'avatar (upsert) dans une
 * transaction. La contrainte `UNIQUE(avatar_id)` garantit un seul enregistrement.
 */
export async function putMeasurements(userId: number, data: PutMeasurementsInput): Promise<PutMeasurementsResult> {
  return requireDataSource().transaction(async (manager) => {
    await lockOwner(manager, userId)

    const avatar = await lockAvatar(manager, userId)
    if (!avatar) return { ok: false, reason: 'avatar_not_found' }

    const values = {
      heightCm: data.heightCm === null ? null : toDecimal(data.heightCm),
      weightKg: data.weightKg === null ? null : toDecimal(data.weightKg),
      chestCm: data.chestCm === null ? null : toDecimal(data.chestCm),
      waistCm: data.waistCm === null ? null : toDecimal(data.waistCm),
      hipCm: data.hipCm === null ? null : toDecimal(data.hipCm),
    }

    const repo = manager.getRepository(BodyMeasurement)
    const existing = await repo.findOne({ where: { avatarId: avatar.id }, lock: { mode: 'pessimistic_write' } })
    if (existing) {
      await repo.update(existing.id, values)
    } else {
      await repo.save(repo.create({ avatarId: avatar.id, ...values }))
    }
    return { ok: true, avatarId: avatar.id }
  })
}

/** Supprime les mensurations de l'avatar du compte dans une transaction. */
export async function removeMeasurements(userId: number): Promise<RemoveMeasurementsResult> {
  return requireDataSource().transaction(async (manager) => {
    await lockOwner(manager, userId)

    const avatar = await lockAvatar(manager, userId)
    if (!avatar) return { ok: false, reason: 'avatar_not_found' }

    const repo = manager.getRepository(BodyMeasurement)
    const existing = await repo.findOne({ where: { avatarId: avatar.id }, lock: { mode: 'pessimistic_write' } })
    if (!existing) return { ok: false, reason: 'measurements_not_found' }

    await repo.delete(existing.id)
    return { ok: true }
  })
}
