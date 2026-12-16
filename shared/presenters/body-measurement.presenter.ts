import type { BodyMeasurementDto } from '../dtos/body-measurement.dto'

/** Contrat de sortie des mensurations corporelles. */
export type BodyMeasurementPresenter = Pick<
  BodyMeasurementDto,
  'id' | 'avatarId' | 'heightCm' | 'weightKg' | 'chestCm' | 'waistCm' | 'hipCm'
>
