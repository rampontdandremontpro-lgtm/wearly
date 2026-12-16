// Test d'ANNULATION RÉELLE d'une transaction : première écriture (INSERT vêtement)
// réussie, puis seconde écriture en échec (couleur inexistante -> violation FK).
// On vérifie qu'aucun vêtement résiduel ne subsiste après le rollback.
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

  let failed = false
  try {
    await ds.transaction(async (manager) => {
      const res = await manager.getRepository(Clothing).insert({
        userId: 1, categoryId: 1, brandId: null, name: 'ROLLBACK TEST', imageUrl: '/images/r.jpg', size: null, isFavorite: false,
      })
      // 2e écriture : couleur 999 inexistante -> violation de clé étrangère
      await manager.getRepository(ClothingColor).insert({ clothingId: res.identifiers[0].id, colorId: 999 })
    })
    console.error('FAIL: la transaction aurait dû échouer')
    failed = true
  } catch (e) {
    console.log('OK  : transaction échouée comme prévu (rollback déclenché) —', e.message.split('\n')[0])
  }

  const remaining = await ds.getRepository(Clothing).countBy({ name: 'ROLLBACK TEST' })
  const ok = remaining === 0
  console.log(ok ? 'OK  : aucun vêtement « ROLLBACK TEST » résiduel (annulation réelle)' : `FAIL: ${remaining} vêtement(s) résiduel(s)`)
  await ds.destroy()
  process.exit(ok && !failed ? 0 : 1)
}

main().catch((e) => { console.error('FAIL:', e.message); process.exit(1) })
