import { Entity, Column, PrimaryGeneratedColumn, OneToOne, JoinColumn } from 'typeorm'
import { User } from './User'
import { BodyMeasurement } from './BodyMeasurement'

/**
 * Avatar — table `avatars`.
 * `user_id` est UNIQUE (relation 1:1 avec `users`).
 */
@Entity('avatars')
export class Avatar {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number

  @Column({ name: 'user_id', type: 'int', unsigned: true, unique: true })
  userId!: number

  @OneToOne(() => User, (user) => user.avatar, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'user_id' })
  user!: User

  @Column({ type: 'enum', enum: ['female', 'male'], name: 'base_model' })
  baseModel!: 'female' | 'male'

  @Column({ type: 'enum', enum: ['A', 'V', 'H', 'X', 'O'], name: 'morphology', nullable: true })
  morphology!: 'A' | 'V' | 'H' | 'X' | 'O' | null

  @Column({ type: 'char', length: 7, name: 'skin_color', nullable: true })
  skinColor!: string | null

  @Column({ name: 'created_at', type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  createdAt!: Date

  @OneToOne(() => BodyMeasurement, (bodyMeasurement) => bodyMeasurement.avatar)
  bodyMeasurement!: BodyMeasurement
}
