import { plainToInstance } from 'class-transformer'
import type { PutMeasurementsInput } from '../../../shared'
import { badRequest } from '../middlewares/AppError'
import { PutMeasurementsInputDto } from '../inputs/body-measurement.input'
import { isRecord, validateInput } from './helpers'

/** Les cinq mensurations exigées par le contrat PUT. */
const MEASUREMENT_FIELDS = ['heightCm', 'weightKg', 'chestCm', 'waistCm', 'hipCm'] as const

/**
 * Valide et transforme le corps d'un remplacement complet des mensurations (PUT).
 * Les cinq propriétés doivent être présentes, chacune étant un nombre valide ou `null`.
 *
 * @param body  Corps HTTP (`unknown`).
 * @returns     Un `PutMeasurementsInput` validé.
 * @throws      `AppError` 400 (structure, champ manquant ou valeur invalide).
 */
export async function parsePutMeasurementsInput(body: unknown): Promise<PutMeasurementsInput> {
  if (!isRecord(body)) throw badRequest('Le corps de la requête doit être un objet JSON.')

  const missing = MEASUREMENT_FIELDS.filter((field) => !(field in body))
  if (missing.length > 0) {
    throw badRequest(`Champ(s) obligatoire(s) manquant(s) : ${missing.join(', ')}.`)
  }

  const dto = plainToInstance(PutMeasurementsInputDto, body)
  await validateInput(dto)
  return dto
}
