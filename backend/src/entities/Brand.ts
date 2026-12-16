import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm'

/** Marque de vêtement — table `brands`. */
@Entity('brands')
export class Brand {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number

  @Column({ type: 'varchar', length: 100, unique: true })
  name!: string
}
