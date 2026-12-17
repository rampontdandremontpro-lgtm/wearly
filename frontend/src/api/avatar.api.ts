import type {
  AvatarPresenter,
  BodyMeasurementPresenter,
  CreateAvatarInput,
  PutMeasurementsInput,
  UpdateAvatarInput,
} from '../types'
import { ApiRequestError, client } from './client'

/** GET qui renvoie `null` sur un 404 (ressource absente = état normal, pas une erreur). */
async function getOrNull<T>(path: string): Promise<T | null> {
  try {
    return await client.get<T>(path)
  } catch (e) {
    if (e instanceof ApiRequestError && e.status === 404) return null
    throw e
  }
}

/** GET /api/avatar — `null` si aucun avatar n'existe. */
export function getAvatar(): Promise<AvatarPresenter | null> {
  return getOrNull<AvatarPresenter>('/api/avatar')
}

/** POST /api/avatar — création de l'avatar. */
export function createAvatar(input: CreateAvatarInput): Promise<AvatarPresenter> {
  return client.post<AvatarPresenter>('/api/avatar', input)
}

/** PATCH /api/avatar — modification partielle de l'avatar. */
export function updateAvatar(input: UpdateAvatarInput): Promise<AvatarPresenter> {
  return client.patch<AvatarPresenter>('/api/avatar', input)
}

/** DELETE /api/avatar — suppression de l'avatar (et de ses mensurations). */
export function deleteAvatar(): Promise<void> {
  return client.delete<void>('/api/avatar')
}

/** GET /api/avatar/measurements — `null` si aucune mensuration n'existe. */
export function getMeasurements(): Promise<BodyMeasurementPresenter | null> {
  return getOrNull<BodyMeasurementPresenter>('/api/avatar/measurements')
}

/** PUT /api/avatar/measurements — création ou remplacement intégral des mensurations. */
export function putMeasurements(input: PutMeasurementsInput): Promise<BodyMeasurementPresenter> {
  return client.put<BodyMeasurementPresenter>('/api/avatar/measurements', input)
}

/** DELETE /api/avatar/measurements — suppression des mensurations. */
export function deleteMeasurements(): Promise<void> {
  return client.delete<void>('/api/avatar/measurements')
}
