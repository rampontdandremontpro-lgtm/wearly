// Vérifications EN LECTURE SEULE (aucune écriture) :
//  1. les mappers lèvent une erreur si une relation obligatoire n'est pas chargée ;
//  2. conversion DECIMAL -> number fini ;
//  3. dates en chaîne ISO valide ;
//  4. relations chargées correctement mappées.
//
// Usage (depuis backend/) : node scripts/check-readonly.cjs
// Se connecte à la base définie par DB_NAME (.env) en lecture seule.
require('reflect-metadata')
require('dotenv/config')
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
const { toClothingPresenter } = require('../dist/backend/src/mappers/clothing.mapper.js')
const { toOutfitPresenter } = require('../dist/backend/src/mappers/outfit.mapper.js')
const { toBodyMeasurementPresenter } = require('../dist/backend/src/mappers/body-measurement.mapper.js')

const entities = [User, Category, Brand, Color, Clothing, ClothingColor, Outfit, OutfitClothing, Avatar, BodyMeasurement]

let failures = 0
function assert(cond, label) {
  if (cond) console.log('OK  :', label)
  else { console.error('FAIL:', label); failures += 1 }
}

async function main() {
  // 1. Mapper strict : relation obligatoire non chargée -> erreur (pas de tableau vide silencieux)
  const bareClothing = { id: 1, userId: 1, categoryId: 1, brandId: null, name: 'x', imageUrl: '/x.jpg', size: null, isFavorite: false }
  let threw = false
  try { toClothingPresenter(bareClothing) } catch { threw = true }
  assert(threw, "toClothingPresenter lève si « clothingColors » non chargée")

  const bareOutfit = { id: 1, userId: 1, name: 'x', description: null, createdAt: new Date() }
  threw = false
  try { toOutfitPresenter(bareOutfit) } catch { threw = true }
  assert(threw, "toOutfitPresenter lève si « outfitClothes » non chargée")

  // 2. Lecture (base définie par DB_NAME)
  const ds = new DataSource({
    type: 'mariadb',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    entities,
    synchronize: false,
    dropSchema: false,
  })
  await ds.initialize()

  // DECIMAL -> number fini
  const bm = await ds.getRepository(BodyMeasurement).findOneBy({ avatarId: 1 })
  const bp = toBodyMeasurementPresenter(bm)
  const finite = [bp.heightCm, bp.weightKg, bp.chestCm, bp.waistCm, bp.hipCm].every((v) => v === null || Number.isFinite(v))
  assert(finite, 'conversion DECIMAL -> number fini')

  // Dates ISO valides
  const avatar = await ds.getRepository(Avatar).findOneBy({ id: 1 })
  const { toAvatarPresenter } = require('../dist/backend/src/mappers/avatar.mapper.js')
  const ap = toAvatarPresenter(avatar)
  assert(typeof ap.createdAt === 'string' && !Number.isNaN(Date.parse(ap.createdAt)), 'createdAt avatar en chaîne ISO valide')

  // Relations chargées mappées (tenue + vêtements + couleurs)
  const outfit = await ds.getRepository(Outfit).findOne({
    where: { id: 1 },
    relations: { outfitClothes: { clothing: { clothingColors: { color: true } } } },
  })
  const op = toOutfitPresenter(outfit)
  assert(op.clothes.length === 2, 'tenue : 2 vêtements mappés via relations')
  assert(op.clothes.every((c) => Array.isArray(c.colors)), 'chaque vêtement possède un tableau colors')

  await ds.destroy()
  console.log(failures === 0 ? '\nTOUS LES CONTRÔLES LECTURE PASSENT' : `\n${failures} ÉCHEC(S)`)
  process.exit(failures === 0 ? 0 : 1)
}

main().catch((e) => { console.error('FAIL:', e.message); process.exit(1) })
