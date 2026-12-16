import type { EntityManager } from 'typeorm'
import { User } from '../entities/User'

/**
 * Verrou transactionnel sur le propriétaire (ligne `users`).
 *
 * Point de sérialisation commun à **toutes** les mutations du dressing (vêtements
 * ET tenues) : toute opération d'écriture commence par verrouiller la ligne du
 * compte de démonstration (`SELECT … FOR UPDATE`). Cela empêche une création ou
 * modification concurrente de produire une tenue vide ou invalide.
 */
export async function lockOwner(manager: EntityManager, userId: number): Promise<void> {
  await manager
    .getRepository(User)
    .createQueryBuilder('user')
    .setLock('pessimistic_write')
    .where('user.id = :userId', { userId })
    .getOne()
}
