import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, OneToMany, JoinColumn, Index, Check } from 'typeorm'
import { User } from './User'
import { Category } from './Category'
import { Brand } from './Brand'
import { ClothingColor } from './ClothingColor'

/**
 * Vêtement — table `clothes`.
 *
 * Les index et la contrainte CHECK reflètent `database/schema.sql` :
 * - `idx_clothes_user_category` (user_id, category_id)
 * - `idx_clothes_category` (category_id)
 * - `idx_clothes_brand` (brand_id)
 * - `chk_clothes_favorite` (is_favorite IN (0, 1))
 */
@Entity('clothes')
@Index('idx_clothes_user_category', ['userId', 'categoryId'])
@Index('idx_clothes_category', ['categoryId'])
@Index('idx_clothes_brand', ['brandId'])
@Check('chk_clothes_favorite', 'is_favorite IN (0, 1)')
export class Clothing {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number

  @Column({ name: 'user_id', type: 'int', unsigned: true })
  userId!: number

  @ManyToOne(() => User, (user) => user.clothings, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'user_id' })
  user!: User

  @Column({ name: 'category_id', type: 'int', unsigned: true })
  categoryId!: number

  @ManyToOne(() => Category, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'category_id' })
  category!: Category

  @Column({ name: 'brand_id', type: 'int', unsigned: true, nullable: true })
  brandId!: number | null

  @ManyToOne(() => Brand, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'brand_id' })
  brand!: Brand | null

  @Column({ type: 'varchar', length: 100 })
  name!: string

  @Column({ type: 'varchar', length: 2048, name: 'image_url' })
  imageUrl!: string

  @Column({ type: 'varchar', length: 30, nullable: true })
  size!: string | null

  @Column({ type: 'boolean', name: 'is_favorite', default: false })
  isFavorite!: boolean

  @OneToMany(() => ClothingColor, (clothingColor) => clothingColor.clothing)
  clothingColors!: ClothingColor[]
}
