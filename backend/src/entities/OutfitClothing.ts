import { Entity, PrimaryColumn, ManyToOne, JoinColumn, Index } from 'typeorm'
import { Outfit } from './Outfit'
import { Clothing } from './Clothing'

/**
 * Table de jointure tenue ↔ vêtement — table `outfit_clothes`.
 * Clé primaire composée (outfit_id, clothes_id).
 */
@Entity('outfit_clothes')
@Index('idx_outfit_clothes_clothes', ['clothingId'])
export class OutfitClothing {
  @PrimaryColumn({ name: 'outfit_id', type: 'int', unsigned: true })
  outfitId!: number

  @PrimaryColumn({ name: 'clothes_id', type: 'int', unsigned: true })
  clothingId!: number

  @ManyToOne(() => Outfit, (outfit) => outfit.outfitClothes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'outfit_id' })
  outfit!: Outfit

  @ManyToOne(() => Clothing, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'clothes_id' })
  clothing!: Clothing
}
