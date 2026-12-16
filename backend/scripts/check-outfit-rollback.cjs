// Test ciblé d'ANNULATION d'une transaction de CRÉATION DE TENUE :
//  1. vérifie la base réellement connectée (SELECT DATABASE()) ;
//  2. verrou propriétaire + première écriture (INSERT tenue), confirmée DANS la transaction ;
//  3. seconde écriture en échec (association à un vêtement inexistant -> violation FK) ;
//  4. on vérifie qu'aucune tenue résiduelle ne subsiste après le rollback.
//
// Usage (depuis backend/) : node scripts/check-outfit-rollback.cjs
// ⚠️ Ce script ÉCRIT. PROTECTION : base cible codée en dur à `wearly_test`.
require('reflect-metadata')
require('dotenv/config')

const TARGET_DB = 'wearly_test'
console.log(`[protection] Base d'écriture ciblée : ${TARGET_DB}`)

const { DataSource } = require('typeorm')
const { User } = require('../dist/backend/src/entities/User.js')
const { Category } = require('../dist/backend/src/entities/Category.js')
const { Brand } = require('../dist/backend/src/entities/Brand.js')
const { Color } = require('../dist/backend/src/entities/Color.js')
const { Clothing } = require('../dist/backend/src/entities/Clothing.js')
const { ClothingColor } = require('../dist/backend/src/entities/ClothingColor.js')
const { Outfit } = require('../dist/backend/src/entities/Outfit.js')
const { OutfitClothing } = require('../dist/backend/src/entities/OutfitClothing.js')
const { Avatar } = require('../dist/backend/src/entities/Avatar.js')
const { BodyMeasurement } = require('../dist/backend/src/entities/BodyMeasurement.js')
const { lockOwner } = require('../dist/backend/src/repositories/locking.js')

const entities = [User, Category, Brand, Color, Clothing, ClothingColor, Outfit, OutfitClothing, Avatar, BodyMeasurement]

async function main() {
  const ds = new DataSource({
    type: 'mariadb',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: TARGET_DB,
    entities,
    synchronize: false,
    dropSchema: false,
  })
  await ds.initialize()

  const dbRows = await ds.query('SELECT DATABASE() AS db')
  const connectedDb = dbRows[0] && dbRows[0].db
  if (connectedDb !== TARGET_DB) {
    console.error(`FAIL: base connectée inattendue (${connectedDb})`)
    process.exit(1)
  }
  console.log(`OK  : base connectée vérifiée via SELECT DATABASE() = ${connectedDb}`)

  let firstWriteConfirmed = false
  let failed = false
  try {
    await ds.transaction(async (manager) => {
      await lockOwner(manager, 1)
      const res = await manager.getRepository(Outfit).insert({ userId: 1, name: 'ROLLBACK OUTFIT', description: null })
      const outfitId = res.identifiers[0].id

      const inTx = await manager.getRepository(Outfit).countBy({ id: outfitId })
      if (inTx !== 1) throw new Error('1re écriture non visible dans la transaction')
      firstWriteConfirmed = true

      // 2e écriture : vêtement 999 inexistant -> violation de clé étrangère
      await manager.getRepository(OutfitClothing).insert({ outfitId, clothingId: 999 })
    })
    console.error('FAIL: la transaction aurait dû échouer')
    failed = true
  } catch (e) {
    const expected = /foreign key constraint fails|ER_NO_REFERENCED_ROW/i.test(e.message)
    console.log(expected ? 'OK  : 2e écriture a échoué (violation FK), rollback déclenché' : `OK  : échec (${e.message.split('\n')[0]})`)
  }

  console.log(firstWriteConfirmed ? 'OK  : la 1re écriture (tenue) a bien réussi avant l’échec attendu' : 'FAIL: 1re écriture non confirmée')

  const remaining = await ds.getRepository(Outfit).countBy({ name: 'ROLLBACK OUTFIT' })
  const ok = remaining === 0
  console.log(ok ? 'OK  : aucune tenue « ROLLBACK OUTFIT » résiduelle (annulation réelle)' : `FAIL: ${remaining} tenue(s) résiduelle(s)`)

  await ds.destroy()
  process.exit(ok && !failed && firstWriteConfirmed ? 0 : 1)
}

main().catch((e) => { console.error('FAIL:', e.message); process.exit(1) })
