import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, OneToMany, JoinColumn, Index } from 'typeorm'
import { User } from './User'
import { OutfitClothing } from './OutfitClothing'

/**
 * Tenue — table `outfits`.
 * Index `idx_outfits_user_created` (user_id, created_at).
 */
@Entity('outfits')
@Index('idx_outfits_user_created', ['userId', 'createdAt'])
export class Outfit {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number

  @Column({ name: 'user_id', type: 'int', unsigned: true })
  userId!: number

  @ManyToOne(() => User, (user) => user.outfits, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'user_id' })
  user!: User

  @Column({ type: 'varchar', length: 100 })
  name!: string

  @Column({ type: 'text', nullable: true })
  description!: string | null

  @Column({ name: 'created_at', type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  createdAt!: Date

  @OneToMany(() => OutfitClothing, (outfitClothing) => outfitClothing.outfit)
  outfitClothes!: OutfitClothing[]
}
