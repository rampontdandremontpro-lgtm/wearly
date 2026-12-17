import {
  registerDecorator,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  type ValidationArguments,
  type ValidationOptions,
} from 'class-validator'

/**
 * Bornes de la colonne `DECIMAL(5,2)` : strictement positif, au plus 2 décimales.
 * Le plus petit positif représentable est `0.01` ; le plus grand est `999.99`.
 */
export const MIN_MEASUREMENT = 0.01
export const MAX_MEASUREMENT = 999.99

/** Facteur d'échelle pour vérifier la précision (2 décimales). */
const SCALE = 100

/** Tolérance d'arrondi flottant pour la comparaison décimale. */
const EPSILON = 1e-6

/**
 * Vérifie qu'une valeur est une mensuration `DECIMAL(5,2)` valide :
 * nombre fini, strictement positif, ≤ 999,99 et au plus 2 décimales.
 * Aucun arrondi silencieux : une valeur hors précision est refusée.
 * (`null` est géré par `@IsOptional` en amont et n'atteint pas ce validateur.)
 */
@ValidatorConstraint({ name: 'isMeasurement', async: false })
class IsMeasurementConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    if (typeof value !== 'number' || !Number.isFinite(value)) return false
    if (value < MIN_MEASUREMENT || value > MAX_MEASUREMENT) return false
    const scaled = value * SCALE
    return Math.abs(scaled - Math.round(scaled)) < EPSILON
  }

  defaultMessage(args: ValidationArguments): string {
    return `Le champ « ${args.property} » doit être un nombre fini strictement positif (au plus 2 décimales, maximum ${MAX_MEASUREMENT}).`
  }
}

/** Décorateur class-validator : mensuration `DECIMAL(5,2)` valide. */
export function IsMeasurement(validationOptions?: ValidationOptions): PropertyDecorator {
  return function (object: object, propertyName: string | symbol): void {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName as string,
      options: validationOptions,
      validator: IsMeasurementConstraint,
    })
  }
}
