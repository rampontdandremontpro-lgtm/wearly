import { Entity, Column, PrimaryGeneratedColumn, OneToMany, OneToOne } from 'typeorm'
import { Clothing } from './Clothing'
import { Outfit } from './Outfit'
import { Avatar } from './Avatar'

/** Utilisateur — table `users`. */
@Entity('users')
export class User {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id!: number

  @Column({ type: 'varchar', length: 80 })
  username!: string

  @Column({ type: 'varchar', length: 254, unique: true })
  email!: string

  @OneToMany(() => Clothing, (clothing) => clothing.user)
  clothings!: Clothing[]

  @OneToMany(() => Outfit, (outfit) => outfit.user)
  outfits!: Outfit[]

  @OneToOne(() => Avatar, (avatar) => avatar.user)
  avatar!: Avatar
}
