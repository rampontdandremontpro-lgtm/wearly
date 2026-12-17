import type { AvatarPresenter, BodyMeasurementPresenter } from '../../../shared'
import { DEMO_USER_ID } from '../config/constants'
import { conflict, notFound } from '../middlewares/AppError'
import * as avatarRepository from '../repositories/avatar.repository'
import { parseCreateAvatarInput, parseUpdateAvatarInput } from '../validators/avatar.validator'
import { parsePutMeasurementsInput } from '../validators/body-measurement.validator'

/**
 * Retourne l'avatar du compte de démonstration.
 *
 * @returns   L'avatar.
 * @throws    `AppError` 404 si aucun avatar n'existe.
 */
export async function get(): Promise<AvatarPresenter> {
  const avatar = await avatarRepository.findByUser(DEMO_USER_ID)
  if (!avatar) throw notFound('Avatar introuvable.')
  return avatar
}

/**
 * Crée l'avatar du compte de démonstration (validation à l'exécution puis écriture).
 *
 * @param body  Corps HTTP non typé (`unknown`), validé en `CreateAvatarInput`.
 * @returns     L'avatar créé.
 * @throws      `AppError` 400 (champs invalides) ou 409 (avatar déjà présent).
 */
export async function create(body: unknown): Promise<AvatarPresenter> {
  const data = await parseCreateAvatarInput(body)
  const result = await avatarRepository.create(data, DEMO_USER_ID)
  if (!result.ok) throw conflict('Un avatar existe déjà pour ce compte.')
  const created = await avatarRepository.findByUser(DEMO_USER_ID)
  if (!created) throw new Error('Impossible de relire l\u2019avatar créé.')
  return created
}

/**
 * Modifie partiellement l'avatar du compte de démonstration.
 *
 * @param body  Corps HTTP non typé, validé en `UpdateAvatarInput`.
 * @returns     L'avatar modifié.
 * @throws      `AppError` 400 ou 404.
 */
export async function update(body: unknown): Promise<AvatarPresenter> {
  const data = await parseUpdateAvatarInput(body)
  const result = await avatarRepository.update(DEMO_USER_ID, data)
  if (!result.ok) throw notFound('Avatar introuvable.')
  const updated = await avatarRepository.findByUser(DEMO_USER_ID)
  if (!updated) throw new Error('Impossible de relire l\u2019avatar modifié.')
  return updated
}

/**
 * Supprime l'avatar du compte de démonstration (et ses mensurations associées).
 *
 * @throws `AppError` 404 si aucun avatar n'existe.
 */
export async function remove(): Promise<void> {
  const result = await avatarRepository.remove(DEMO_USER_ID)
  if (!result.ok) throw notFound('Avatar introuvable.')
}

/**
 * Retourne les mensurations de l'avatar du compte de démonstration.
 *
 * @returns   Les mensurations.
 * @throws    `AppError` 404 si l'avatar ou les mensurations n'existent pas.
 */
export async function getMeasurements(): Promise<BodyMeasurementPresenter> {
  const avatar = await avatarRepository.findByUser(DEMO_USER_ID)
  if (!avatar) throw notFound('Avatar introuvable.')
  const measurements = await avatarRepository.findMeasurementsByAvatar(avatar.id)
  if (!measurements) throw notFound('Mensurations introuvables.')
  return measurements
}

/**
 * Crée ou remplace intégralement les mensurations de l'avatar (PUT).
 *
 * @param body  Corps HTTP non typé, validé en `PutMeasurementsInput`.
 * @returns     Les mensurations enregistrées.
 * @throws      `AppError` 400 (champ manquant ou invalide) ou 404 (avatar absent).
 */
export async function putMeasurements(body: unknown): Promise<BodyMeasurementPresenter> {
  const data = await parsePutMeasurementsInput(body)
  const result = await avatarRepository.putMeasurements(DEMO_USER_ID, data)
  if (!result.ok) throw notFound('Avatar introuvable.')
  const measurements = await avatarRepository.findMeasurementsByAvatar(result.avatarId)
  if (!measurements) throw new Error('Impossible de relire les mensurations.')
  return measurements
}

/**
 * Supprime les mensurations de l'avatar du compte de démonstration.
 *
 * @throws `AppError` 404 si l'avatar ou les mensurations n'existent pas.
 */
export async function removeMeasurements(): Promise<void> {
  const result = await avatarRepository.removeMeasurements(DEMO_USER_ID)
  if (!result.ok) {
    if (result.reason === 'avatar_not_found') throw notFound('Avatar introuvable.')
    throw notFound('Mensurations introuvables.')
  }
}
