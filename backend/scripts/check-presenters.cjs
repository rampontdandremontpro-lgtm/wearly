// Preuve que `plainToInstance` + `@Expose` + `@Type` + `excludeExtraneousValues`
// empêchent toute fuite de champs internes, y compris dans les tableaux imbriqués
// (`colors` et `clothes`).
//
// Usage (depuis backend/) : node scripts/check-presenters.cjs
// Aucune base de données requise.
require('reflect-metadata')
const { plainToInstance } = require('class-transformer')
const { ClothingPresenter } = require('../dist/backend/src/presenters/clothing.presenter.js')
const { OutfitPresenter } = require('../dist/backend/src/presenters/outfit.presenter.js')

let failures = 0
function assert(cond, label) {
  if (cond) console.log('OK  :', label)
  else { console.error('FAIL:', label); failures += 1 }
}
const keys = (obj) => Object.keys(obj).sort().join(',')

// Objet « pollué » simulant une entité avec des champs internes/relations.
const pollutedClothing = {
  id: 1, userId: 1, categoryId: 1, brandId: null, name: 'X', imageUrl: '/x.jpg', size: null, isFavorite: false,
  clothingColors: 'RELATION_INTERNE', category: { id: 1, name: 'secret' }, user: { password: 'SECRET' }, internalToken: 'TOKEN',
  colors: [{ id: 1, name: 'Blanc', hexCode: '#FFFFFF', internal: 'LEAK' }],
}

const clothing = plainToInstance(ClothingPresenter, pollutedClothing, { excludeExtraneousValues: true })
const clothingJson = JSON.parse(JSON.stringify(clothing))

assert(keys(clothingJson) === 'brandId,categoryId,colors,id,imageUrl,isFavorite,name,size,userId', 'ClothingPresenter expose exactement les champs @Expose')
assert(!('clothingColors' in clothingJson) && !('category' in clothingJson) && !('user' in clothingJson) && !('internalToken' in clothingJson), 'ClothingPresenter exclut relations et champs internes')
assert(Array.isArray(clothingJson.colors) && clothingJson.colors.length === 1, 'colors est un tableau imbriqué')
assert(keys(clothingJson.colors[0]) === 'hexCode,id,name', 'ColorPresenter imbriqué expose exactement id/name/hexCode')
assert(!('internal' in clothingJson.colors[0]), 'ColorPresenter imbriqué exclut les champs internes')

const pollutedOutfit = {
  id: 1, userId: 1, name: 'Look', description: null, createdAt: '2026-01-01T00:00:00.000Z',
  internal: 'SECRET', outfitClothes: 'RELATION_INTERNE',
  clothes: [pollutedClothing],
}

const outfit = plainToInstance(OutfitPresenter, pollutedOutfit, { excludeExtraneousValues: true })
const outfitJson = JSON.parse(JSON.stringify(outfit))

assert(keys(outfitJson) === 'clothes,createdAt,description,id,name,userId', 'OutfitPresenter expose exactement les champs @Expose')
assert(!('internal' in outfitJson) && !('outfitClothes' in outfitJson), 'OutfitPresenter exclut relations et champs internes')
assert(Array.isArray(outfitJson.clothes) && outfitJson.clothes.length === 1, 'clothes est un tableau imbriqué')
assert(!('internalToken' in outfitJson.clothes[0]) && !('category' in outfitJson.clothes[0]), 'vêtements imbriqués sans fuite interne')
assert(!('internal' in outfitJson.clothes[0].colors[0]), 'couleurs imbriquées des vêtements sans fuite interne')

console.log(failures === 0 ? '\nTOUS LES CONTRÔLES PRESENTERS PASSENT' : `\n${failures} ÉCHEC(S)`)
process.exit(failures === 0 ? 0 : 1)
