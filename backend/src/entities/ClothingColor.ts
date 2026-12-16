import { Entity, PrimaryColumn, ManyToOne, JoinColumn, Index } from 'typeorm'
import { Clothing } from './Clothing'
import { Color } from './Color'

/**
 * Table de jointure vêtement ↔ couleur — table `clothing_colors`.
 * Clé primaire composée (clothes_id, color_id).
 */
@Entity('clothing_colors')
@Index('idx_clothing_colors_color', ['colorId'])
export class ClothingColor {
  @PrimaryColumn({ name: 'clothes_id', type: 'int', unsigned: true })
  clothingId!: number

  @PrimaryColumn({ name: 'color_id', type: 'int', unsigned: true })
  colorId!: number

  @ManyToOne(() => Clothing, (clothing) => clothing.clothingColors, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'clothes_id' })
  clothing!: Clothing

  @ManyToOne(() => Color, (color) => color.clothingColors, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'color_id' })
  color!: Color
}
