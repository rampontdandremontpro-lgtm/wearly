import type { BodyMeasurement } from '../entities/BodyMeasurement'
import type { BodyMeasurementPresenter } from '../../../shared'

/** Convertit une valeur DECIMAL SQL (string) en `number | null` fini. */
function toNumberOrNull(value: string | null): number | null {
  if (value === null) return null
  const num = Number(value)
  if (!Number.isFinite(num)) {
    throw new Error(`Mapper BodyMeasurement : valeur DECIMAL non finie (« ${value} »).`)
  }
  return num
}

/** Transforme une entité `BodyMeasurement` en `BodyMeasurementPresenter`. */
export function toBodyMeasurementPresenter(measurement: BodyMeasurement): BodyMeasurementPresenter {
  return {
    id: measurement.id,
    avatarId: measurement.avatarId,
    heightCm: toNumberOrNull(measurement.heightCm),
    weightKg: toNumberOrNull(measurement.weightKg),
    chestCm: toNumberOrNull(measurement.chestCm),
    waistCm: toNumberOrNull(measurement.waistCm),
    hipCm: toNumberOrNull(measurement.hipCm),
  }
}
