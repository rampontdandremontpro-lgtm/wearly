import {
  registerDecorator,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  type ValidationArguments,
  type ValidationOptions,
} from 'class-validator'

/** Capacité de la colonne TEXT MySQL/MariaDB en octets (utf8mb4). */
export const MAX_TEXT_BYTES = 65535

/**
 * Vérifie que la longueur en **octets** (UTF-8) d'une chaîne ne dépasse pas `max`.
 * Contrairement à `@MaxLength` (qui compte des caractères), ce décorateur respecte la
 * capacité réelle de la colonne TEXT (65 535 octets).
 */
@ValidatorConstraint({ name: 'maxByteLength', async: false })
class MaxByteLengthConstraint implements ValidatorConstraintInterface {
  validate(value: unknown, args: ValidationArguments): boolean {
    if (typeof value !== 'string') return true // géré par @IsString
    return Buffer.byteLength(value, 'utf8') <= (args.constraints[0] as number)
  }

  defaultMessage(args: ValidationArguments): string {
    return `Le champ « ${args.property} » dépasse la capacité de la colonne TEXT (${args.constraints[0]} octets).`
  }
}

/** Décorateur class-validator : longueur maximale en octets UTF-8. */
export function MaxByteLength(max: number, validationOptions?: ValidationOptions): PropertyDecorator {
  return function (object: object, propertyName: string | symbol): void {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName as string,
      options: validationOptions,
      constraints: [max],
      validator: MaxByteLengthConstraint,
    })
  }
}
