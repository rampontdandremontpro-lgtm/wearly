import { Transform } from 'class-transformer'
import {
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator'

/** Motif d'image accepté : URL/path d'image (jpg, png, gif, webp) ou data URI. */
export const IMAGE_PATTERN = /^(data:image\/.*|.*\.(jpe?g|png|gif|webp)([?#].*)?)$/i

/** Transforme une valeur chaîne en la tronquant des espaces de bord. */
const trimString = ({ value }: { value: unknown }): unknown => (typeof value === 'string' ? value.trim() : value)

/**
 * Classe de validation des **créations** de vêtement (class-validator).
 * Sa forme est compatible avec le contrat `CreateClothingInput` de `shared/`.
 *
 * @remarks `brandId` et `size` sont facultatifs et nullables ; `name`, `categoryId`,
 * `imageUrl` et `colorIds` sont obligatoires.
 */
export class CreateClothingInputDto {
  @Transform(trimString)
  @IsNotEmpty({ message: 'Le champ « name » est obligatoire et doit être une chaîne non vide.' })
  @IsString({ message: 'Le champ « name » doit être une chaîne.' })
  @MaxLength(100, { message: 'Le champ « name » dépasse 100 caractères.' })
  name!: string

  @IsInt({ message: 'Le champ « categoryId » doit être un entier positif.' })
  @Min(1, { message: 'Le champ « categoryId » doit être un entier positif.' })
  categoryId!: number

  @Transform(trimString)
  @IsNotEmpty({ message: 'Le champ « imageUrl » est obligatoire et doit être une chaîne non vide.' })
  @IsString({ message: 'Le champ « imageUrl » doit être une chaîne.' })
  @MaxLength(2048, { message: 'Le champ « imageUrl » dépasse 2048 caractères.' })
  @Matches(IMAGE_PATTERN, { message: 'Le champ « imageUrl » doit pointer vers une image (jpg, jpeg, png, gif, webp).' })
  imageUrl!: string

  @IsArray({ message: 'Le champ « colorIds » est obligatoire et doit être un tableau.' })
  @ArrayMinSize(1, { message: 'Le champ « colorIds » doit contenir au moins une couleur.' })
  @ArrayUnique({ message: 'Aucune couleur en double n\u2019est autorisée.' })
  @IsInt({ each: true, message: 'Chaque couleur doit être un entier positif.' })
  @Min(1, { each: true, message: 'Chaque couleur doit être un entier positif.' })
  colorIds!: number[]

  @IsOptional()
  @IsInt({ message: 'Le champ « brandId » doit être un entier positif.' })
  @Min(1, { message: 'Le champ « brandId » doit être un entier positif.' })
  brandId?: number | null

  @IsOptional()
  @Transform(trimString)
  @IsNotEmpty({ message: 'Le champ « size » doit être une chaîne non vide.' })
  @IsString({ message: 'Le champ « size » doit être une chaîne.' })
  @MaxLength(30, { message: 'Le champ « size » dépasse 30 caractères.' })
  size?: string | null

  @ValidateIf((_object, value) => value !== undefined)
  @IsBoolean({ message: 'Le champ « isFavorite » doit être un booléen.' })
  isFavorite?: boolean
}

/**
 * Classe de validation des **modifications partielles** de vêtement (PATCH).
 * Tous les champs sont facultatifs. Pour les champs non nullables, `null` est
 * refusé : `ValidateIf` ne saute que la valeur `undefined` (propriété absente).
 *
 * @remarks `brandId` et `size` restent nullables (null = effacer la valeur).
 */
export class UpdateClothingInputDto {
  @ValidateIf((_object, value) => value !== undefined)
  @Transform(trimString)
  @IsNotEmpty({ message: 'Le champ « name » doit être une chaîne non vide.' })
  @IsString({ message: 'Le champ « name » doit être une chaîne.' })
  @MaxLength(100, { message: 'Le champ « name » dépasse 100 caractères.' })
  name?: string

  @ValidateIf((_object, value) => value !== undefined)
  @IsInt({ message: 'Le champ « categoryId » doit être un entier positif.' })
  @Min(1, { message: 'Le champ « categoryId » doit être un entier positif.' })
  categoryId?: number

  @ValidateIf((_object, value) => value !== undefined)
  @Transform(trimString)
  @IsNotEmpty({ message: 'Le champ « imageUrl » doit être une chaîne non vide.' })
  @IsString({ message: 'Le champ « imageUrl » doit être une chaîne.' })
  @MaxLength(2048, { message: 'Le champ « imageUrl » dépasse 2048 caractères.' })
  @Matches(IMAGE_PATTERN, { message: 'Le champ « imageUrl » doit pointer vers une image (jpg, jpeg, png, gif, webp).' })
  imageUrl?: string

  @ValidateIf((_object, value) => value !== undefined)
  @IsArray({ message: 'Le champ « colorIds » doit être un tableau.' })
  @ArrayMinSize(1, { message: 'Le champ « colorIds » doit contenir au moins une couleur.' })
  @ArrayUnique({ message: 'Aucune couleur en double n\u2019est autorisée.' })
  @IsInt({ each: true, message: 'Chaque couleur doit être un entier positif.' })
  @Min(1, { each: true, message: 'Chaque couleur doit être un entier positif.' })
  colorIds?: number[]

  @IsOptional()
  @IsInt({ message: 'Le champ « brandId » doit être un entier positif.' })
  @Min(1, { message: 'Le champ « brandId » doit être un entier positif.' })
  brandId?: number | null

  @IsOptional()
  @Transform(trimString)
  @IsNotEmpty({ message: 'Le champ « size » doit être une chaîne non vide.' })
  @IsString({ message: 'Le champ « size » doit être une chaîne.' })
  @MaxLength(30, { message: 'Le champ « size » dépasse 30 caractères.' })
  size?: string | null

  @ValidateIf((_object, value) => value !== undefined)
  @IsBoolean({ message: 'Le champ « isFavorite » doit être un booléen.' })
  isFavorite?: boolean
}
