import type { BodyMeasurementDto } from '../dtos/body-measurement.dto'

/**
 * Corps d'un remplacement complet des mensurations (PUT).
 * Toutes les mesures sont exigées (une valeur absente n'est pas un `null`).
 * `id` et `avatarId` sont contrôlés par le serveur.
 */
export type PutMeasurementsInput = Omit<BodyMeasurementDto, 'id' | 'avatarId'>
