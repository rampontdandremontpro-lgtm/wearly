import { Expose } from 'class-transformer'

/**
 * Presenter (classe) des mensurations corporelles.
 * Compatible avec le contrat partagé `BodyMeasurementPresenter` (`shared/`).
 * Les valeurs DECIMAL (chaînes SQL) sont converties en `number | null` par le mapper.
 */
export class BodyMeasurementPresenter {
  @Expose()
  id!: number

  @Expose()
  avatarId!: number

  @Expose()
  heightCm!: number | null

  @Expose()
  weightKg!: number | null

  @Expose()
  chestCm!: number | null

  @Expose()
  waistCm!: number | null

  @Expose()
  hipCm!: number | null
}
