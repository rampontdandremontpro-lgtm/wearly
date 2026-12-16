// Test d'ANNULATION RÉELLE d'une transaction :
//  1. vérifie la base réellement connectée (SELECT DATABASE()) ;
//  2. première écriture (INSERT vêtement) — on confirme qu'elle est visible DANS la transaction ;
//  3. seconde écriture en échec (couleur inexistante -> violation FK) ;
//  4. on vérifie qu'aucun vêtement résiduel ne subsiste après le rollback.
//
// Usage (depuis backend/) : node scripts/check-rollback.cjs
// ⚠️ Ce script ÉCRIT. PROTECTION : la base cible est codée en dur à `wearly_test`
// (la variable DB_NAME du .env est ignorée) : impossible d'écrire sur wearly.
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

  // 1. Vérification explicite de la base connectée.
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
      const res = await manager.getRepository(Clothing).insert({
        userId: 1, categoryId: 1, brandId: null, name: 'ROLLBACK TEST', imageUrl: '/images/r.jpg', size: null, isFavorite: false,
      })
      const id = res.identifiers[0].id

      // Confirmation que la 1re écriture est visible DANS la transaction.
      const inTx = await manager.getRepository(Clothing).countBy({ id })
      if (inTx !== 1) throw new Error('1re écriture non visible dans la transaction')
      firstWriteConfirmed = true

      // 2e écriture : couleur 999 inexistante -> violation de clé étrangère.
      await manager.getRepository(ClothingColor).insert({ clothingId: id, colorId: 999 })
    })
    console.error('FAIL: la transaction aurait dû échouer')
    failed = true
  } catch (e) {
    const expected = /foreign key constraint fails|ER_NO_REFERENCED_ROW/i.test(e.message)
    console.log(expected ? 'OK  : 2e écriture a échoué (violation FK), rollback déclenché' : `OK  : échec (${e.message.split('\n')[0]})`)
  }

  console.log(firstWriteConfirmed ? 'OK  : la 1re écriture a bien réussi avant l’échec attendu' : 'FAIL: 1re écriture non confirmée')

  const remaining = await ds.getRepository(Clothing).countBy({ name: 'ROLLBACK TEST' })
  const ok = remaining === 0
  console.log(ok ? 'OK  : aucun vêtement « ROLLBACK TEST » résiduel (annulation réelle)' : `FAIL: ${remaining} vêtement(s) résiduel(s)`)

  await ds.destroy()
  process.exit(ok && !failed && firstWriteConfirmed ? 0 : 1)
}

main().catch((e) => { console.error('FAIL:', e.message); process.exit(1) })
