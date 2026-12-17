import { Transform } from 'class-transformer'
import {
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator'
import { MAX_TEXT_BYTES, MaxByteLength } from '../validators/max-byte-length'

const trimString = ({ value }: { value: unknown }): unknown => (typeof value === 'string' ? value.trim() : value)

const DESCRIPTION_TOO_LONG = `Le champ « description » dépasse la capacité de la colonne TEXT (${MAX_TEXT_BYTES} octets).`

/**
 * Classe de validation des **créations** de tenue.
 * Compatible avec le contrat `CreateOutfitInput` de `shared/`.
 */
export class CreateOutfitInputDto {
  @Transform(trimString)
  @IsNotEmpty({ message: 'Le champ « name » est obligatoire et doit être une chaîne non vide.' })
  @IsString({ message: 'Le champ « name » doit être une chaîne.' })
  @MaxLength(100, { message: 'Le champ « name » dépasse 100 caractères.' })
  name!: string

  @IsOptional()
  @IsString({ message: 'Le champ « description » doit être une chaîne ou null.' })
  @MaxByteLength(MAX_TEXT_BYTES, { message: DESCRIPTION_TOO_LONG })
  description?: string | null

  @IsArray({ message: 'Le champ « clothingIds » est obligatoire et doit être un tableau.' })
  @ArrayMinSize(1, { message: 'Le champ « clothingIds » doit contenir au moins un vêtement.' })
  @ArrayUnique({ message: 'Aucun vêtement en double n\u2019est autorisé.' })
  @IsInt({ each: true, message: 'Chaque vêtement doit être un entier positif.' })
  @Min(1, { each: true, message: 'Chaque vêtement doit être un entier positif.' })
  clothingIds!: number[]
}

/**
 * Classe de validation des **modifications partielles** de tenue (PATCH).
 * `description` reste nullable (null = effacer) ; les autres champs non nullables
 * refusent `null` (`ValidateIf` ne saute que `undefined`).
 */
export class UpdateOutfitInputDto {
  @ValidateIf((_object, value) => value !== undefined)
  @Transform(trimString)
  @IsNotEmpty({ message: 'Le champ « name » doit être une chaîne non vide.' })
  @IsString({ message: 'Le champ « name » doit être une chaîne.' })
  @MaxLength(100, { message: 'Le champ « name » dépasse 100 caractères.' })
  name?: string

  @IsOptional()
  @IsString({ message: 'Le champ « description » doit être une chaîne ou null.' })
  @MaxByteLength(MAX_TEXT_BYTES, { message: DESCRIPTION_TOO_LONG })
  description?: string | null

  @ValidateIf((_object, value) => value !== undefined)
  @IsArray({ message: 'Le champ « clothingIds » doit être un tableau.' })
  @ArrayMinSize(1, { message: 'Le champ « clothingIds » doit contenir au moins un vêtement.' })
  @ArrayUnique({ message: 'Aucun vêtement en double n\u2019est autorisé.' })
  @IsInt({ each: true, message: 'Chaque vêtement doit être un entier positif.' })
  @Min(1, { each: true, message: 'Chaque vêtement doit être un entier positif.' })
  clothingIds?: number[]
}
