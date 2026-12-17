import { plainToInstance } from 'class-transformer'
import type { BodyMeasurement } from '../entities/BodyMeasurement'
import { BodyMeasurementPresenter } from '../presenters/body-measurement.presenter'

/**
 * Convertit une valeur DECIMAL SQL (chaîne) en `number | null` fini.
 * La conversion est explicite et refuse toute valeur non finie.
 */
function toNumberOrNull(value: string | null): number | null {
  if (value === null) return null
  const num = Number(value)
  if (!Number.isFinite(num)) {
    throw new Error(`Mapper BodyMeasurement : valeur DECIMAL non finie (« ${value} »).`)
  }
  return num
}

/**
 * Transforme une entité `BodyMeasurement` en `BodyMeasurementPresenter`.
 * Les DECIMAL (chaînes) sont convertis en nombres JavaScript de façon explicite.
 *
 * @param measurement  Entité TypeORM.
 * @returns            Instance `BodyMeasurementPresenter`.
 */
export function toBodyMeasurementPresenter(measurement: BodyMeasurement): BodyMeasurementPresenter {
  return plainToInstance(
    BodyMeasurementPresenter,
    {
      id: measurement.id,
      avatarId: measurement.avatarId,
      heightCm: toNumberOrNull(measurement.heightCm),
      weightKg: toNumberOrNull(measurement.weightKg),
      chestCm: toNumberOrNull(measurement.chestCm),
      waistCm: toNumberOrNull(measurement.waistCm),
      hipCm: toNumberOrNull(measurement.hipCm),
    },
    { excludeExtraneousValues: true },
  )
}
