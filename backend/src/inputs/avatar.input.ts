import { Transform } from 'class-transformer'
import { IsIn, IsOptional, Matches, ValidateIf } from 'class-validator'

/** Transforme une valeur chaîne en la tronquant des espaces de bord. */
const trimString = ({ value }: { value: unknown }): unknown => (typeof value === 'string' ? value.trim() : value)

const BASE_MODELS = ['female', 'male'] as const
const MORPHOLOGIES = ['A', 'V', 'H', 'X', 'O'] as const

/** Couleur hexadécimale `#RRGGBB` (colonne SQL CHAR(7)). */
const SKIN_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/

/**
 * Classe de validation des **créations** d'avatar (class-validator).
 * Compatible avec le contrat `CreateAvatarInput` de `shared/` :
 * `baseModel` obligatoire, `morphology` et `skinColor` facultatifs et nullables.
 */
export class CreateAvatarInputDto {
  @Transform(trimString)
  @IsIn(BASE_MODELS, { message: 'Le champ « baseModel » doit être « female » ou « male ».' })
  baseModel!: 'female' | 'male'

  @IsOptional()
  @Transform(trimString)
  @IsIn(MORPHOLOGIES, { message: 'Le champ « morphology » doit être A, V, H, X, O ou null.' })
  morphology?: 'A' | 'V' | 'H' | 'X' | 'O' | null

  @IsOptional()
  @Transform(trimString)
  @Matches(SKIN_COLOR_PATTERN, { message: 'Le champ « skinColor » doit être une couleur hexadécimale (#RRGGBB).' })
  skinColor?: string | null
}

/**
 * Classe de validation des **modifications partielles** d'avatar (PATCH).
 * `baseModel` refuse `null` (`ValidateIf` ne saute que `undefined`) ;
 * `morphology` et `skinColor` restent nullables (null = effacer la valeur).
 */
export class UpdateAvatarInputDto {
  @ValidateIf((_object, value) => value !== undefined)
  @Transform(trimString)
  @IsIn(BASE_MODELS, { message: 'Le champ « baseModel » doit être « female » ou « male ».' })
  baseModel?: 'female' | 'male'

  @IsOptional()
  @Transform(trimString)
  @IsIn(MORPHOLOGIES, { message: 'Le champ « morphology » doit être A, V, H, X, O ou null.' })
  morphology?: 'A' | 'V' | 'H' | 'X' | 'O' | null

  @IsOptional()
  @Transform(trimString)
  @Matches(SKIN_COLOR_PATTERN, { message: 'Le champ « skinColor » doit être une couleur hexadécimale (#RRGGBB).' })
  skinColor?: string | null
}
