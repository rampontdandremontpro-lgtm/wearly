/**
 * Contrat de données des mensurations corporelles.
 * Les valeurs sont des `number | null` (converties depuis les DECIMAL SQL par le backend).
 */
export interface BodyMeasurementDto {
  id: number
  avatarId: number
  heightCm: number | null
  weightKg: number | null
  chestCm: number | null
  waistCm: number | null
  hipCm: number | null
}
