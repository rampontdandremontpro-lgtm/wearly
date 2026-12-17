import { IsOptional } from 'class-validator'
import { IsMeasurement } from '../validators/measurement'

/**
 * Classe de validation du **remplacement complet** des mensurations (PUT).
 * Compatible avec le contrat `PutMeasurementsInput` de `shared/` : les cinq
 * propriétés sont exigées (présence contrôlée dans le validateur), chacune étant
 * un `number` valide ou `null`.
 */
export class PutMeasurementsInputDto {
  @IsOptional()
  @IsMeasurement()
  heightCm!: number | null

  @IsOptional()
  @IsMeasurement()
  weightKg!: number | null

  @IsOptional()
  @IsMeasurement()
  chestCm!: number | null

  @IsOptional()
  @IsMeasurement()
  waistCm!: number | null

  @IsOptional()
  @IsMeasurement()
  hipCm!: number | null
}
