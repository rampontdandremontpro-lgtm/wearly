import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm'
import { ClothingColor } from './ClothingColor'

/** Couleur — table `colors`. */
@Entity('colors')
export class Color {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number

  @Column({ type: 'varchar', length: 100, unique: true })
  name!: string

  @Column({ type: 'char', length: 7, name: 'hex_code' })
  hexCode!: string

  @OneToMany(() => ClothingColor, (clothingColor) => clothingColor.color)
  clothingColors!: ClothingColor[]
}
