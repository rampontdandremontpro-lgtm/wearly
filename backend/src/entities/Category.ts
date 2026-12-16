import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm'

/** Catégorie de vêtement — table `categories`. */
@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number

  @Column({ type: 'varchar', length: 100, unique: true })
  name!: string
}
