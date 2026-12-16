import { Entity, Column, PrimaryGeneratedColumn, OneToOne, JoinColumn, Check } from 'typeorm'
import { Avatar } from './Avatar'

/**
 * Mensurations corporelles — table `body_measurements`.
 * `avatar_id` est UNIQUE (relation 1:1 avec `avatars`).
 * Les contraintes CHECK de positivité sont déclarées via `@Check` (métadonnées
 * uniquement ; le schéma réel les porte déjà, cf. `database/schema.sql`).
 */
@Entity('body_measurements')
@Check('chk_height_positive', 'height_cm > 0')
@Check('chk_weight_positive', 'weight_kg > 0')
@Check('chk_chest_positive', 'chest_cm > 0')
@Check('chk_waist_positive', 'waist_cm > 0')
@Check('chk_hip_positive', 'hip_cm > 0')
export class BodyMeasurement {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number

  @Column({ name: 'avatar_id', type: 'int', unsigned: true, unique: true })
  avatarId!: number

  @OneToOne(() => Avatar, (avatar) => avatar.bodyMeasurement, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'avatar_id' })
  avatar!: Avatar

  @Column({ type: 'decimal', precision: 5, scale: 2, name: 'height_cm', nullable: true })
  heightCm!: string | null

  @Column({ type: 'decimal', precision: 5, scale: 2, name: 'weight_kg', nullable: true })
  weightKg!: string | null

  @Column({ type: 'decimal', precision: 5, scale: 2, name: 'chest_cm', nullable: true })
  chestCm!: string | null

  @Column({ type: 'decimal', precision: 5, scale: 2, name: 'waist_cm', nullable: true })
  waistCm!: string | null

  @Column({ type: 'decimal', precision: 5, scale: 2, name: 'hip_cm', nullable: true })
  hipCm!: string | null
}
