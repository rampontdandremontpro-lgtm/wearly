/**
 * Vérifie l'API avatar + mensurations sur le backend de test (wearly_test).
 *
 * Usage :
 *   node scripts/check-avatar.cjs [BASE_URL]
 * Exemple :
 *   node scripts/check-avatar.cjs http://localhost:3002
 *
 * SÉCURITÉ : le script refuse d'exécuter la moindre écriture tant que `/api/health`
 * n'expose pas `database === 'wearly_test'`. Le backend de test doit donc être lancé
 * avec `DB_NAME=wearly_test EXPOSE_DB_NAME=1` (le champ `database` n'est exposé qu'en
 * mode test, jamais en production).
 */
const BASE = process.argv[2] || 'http://localhost:3002'

async function request(method, path, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const text = await res.text()
  let json = null
  try {
    json = text ? JSON.parse(text) : null
  } catch {
    json = text
  }
  return { status: res.status, json }
}

let failures = 0

function check(label, condition, extra = '') {
  const ok = Boolean(condition)
  if (!ok) failures += 1
  console.log(`${ok ? 'PASS' : 'FAIL'} - ${label}${extra ? ` — ${extra}` : ''}`)
}

function keysOf(value) {
  if (value && typeof value === 'object' && !Array.isArray(value)) return Object.keys(value).sort()
  return null
}

/**
 * Confirme, via `/api/health`, que le backend cible est réellement connecté à
 * `wearly_test`. Refuse toute écriture sinon.
 */
async function verifyTestDatabase() {
  const res = await fetch(BASE + '/api/health')
  const json = await res.json().catch(() => null)

  if (res.status !== 200 || !json || json.status !== 'ok') {
    throw new Error(`Backend indisponible ou non sain (status ${res.status}). Tests annulés.`)
  }
  if (json.database !== 'wearly_test') {
    throw new Error(
      `Refus d'exécuter : l'instance cible n'expose pas la base « wearly_test » ` +
        `(database=${JSON.stringify(json.database)}). ` +
        'Lancez le backend de test avec DB_NAME=wearly_test EXPOSE_DB_NAME=1.',
    )
  }
  console.log('INFO - Base vérifiée côté serveur : wearly_test')
}

async function main() {
  await verifyTestDatabase()

  // --- Référence initiale pour la régression (vêtements / tenues). ---
  const clothesBefore = await request('GET', '/api/clothes')
  const outfitsBefore = await request('GET', '/api/outfits')

  // --- Nettoyage initial (idempotence si une exécution précédente a échoué). ---
  await request('DELETE', '/api/avatar')
  await request('DELETE', '/api/avatar/measurements')

  // --- Lecture avant création. ---
  let r = await request('GET', '/api/avatar')
  check('GET /api/avatar sans avatar → 404', r.status === 404)

  r = await request('GET', '/api/avatar/measurements')
  check('GET measurements sans avatar → 404', r.status === 404)

  // --- Validation de création. ---
  r = await request('POST', '/api/avatar', { baseModel: 'alien' })
  check('POST baseModel invalide → 400', r.status === 400)

  r = await request('POST', '/api/avatar', {})
  check('POST baseModel manquant → 400', r.status === 400)

  r = await request('POST', '/api/avatar', { baseModel: 'female', morphology: 'Z' })
  check('POST morphologie invalide → 400', r.status === 400)

  r = await request('POST', '/api/avatar', { baseModel: 'female', skinColor: 'rouge' })
  check('POST skinColor invalide → 400', r.status === 400)

  // --- Création. ---
  r = await request('POST', '/api/avatar', { baseModel: 'female' })
  check('POST avatar valide → 201', r.status === 201)
  const created = r.json
  check('  id et userId présents', created && Number.isInteger(created.id) && created.userId === 1)
  check('  baseModel = female', created && created.baseModel === 'female')
  check('  morphology = null', created && created.morphology === null)
  check('  skinColor = null', created && created.skinColor === null)
  check('  createdAt = chaîne ISO', created && typeof created.createdAt === 'string')
  check('  aucune fuite de champ (6 clés)', JSON.stringify(keysOf(created)) === JSON.stringify(['baseModel', 'createdAt', 'id', 'morphology', 'skinColor', 'userId']))

  // --- Doublon séquentiel. ---
  r = await request('POST', '/api/avatar', { baseModel: 'male' })
  check('POST avatar en double (séquentiel) → 409', r.status === 409)

  // --- Lecture après création. ---
  r = await request('GET', '/api/avatar')
  check('GET /api/avatar existant → 200', r.status === 200 && r.json && r.json.id === created.id)

  // --- Modification partielle. ---
  r = await request('PATCH', '/api/avatar', { morphology: 'X', skinColor: '#702B3C' })
  check('PATCH morphology + skinColor → 200', r.status === 200 && r.json.morphology === 'X' && r.json.skinColor === '#702B3C')

  r = await request('PATCH', '/api/avatar', { baseModel: 'male' })
  check('PATCH baseModel → 200', r.status === 200 && r.json.baseModel === 'male')

  r = await request('PATCH', '/api/avatar', { baseModel: null })
  check('PATCH baseModel null → 400', r.status === 400)

  r = await request('PATCH', '/api/avatar', { morphology: 'Z' })
  check('PATCH morphology invalide → 400', r.status === 400)

  r = await request('PATCH', '/api/avatar', { skinColor: '#12' })
  check('PATCH skinColor invalide → 400', r.status === 400)

  r = await request('PATCH', '/api/avatar', {})
  check('PATCH corps vide → 400', r.status === 400)

  r = await request('PATCH', '/api/avatar', { inconnu: 'x' })
  check('PATCH aucun champ reconnu → 400', r.status === 400)

  r = await request('PATCH', '/api/avatar', { morphology: null, skinColor: null })
  check('PATCH morphology + skinColor null → 200 (effacement)', r.status === 200 && r.json.morphology === null && r.json.skinColor === null)

  // --- Mensurations : absence puis création. ---
  r = await request('GET', '/api/avatar/measurements')
  check('GET measurements sans enregistrement → 404', r.status === 404)

  r = await request('PUT', '/api/avatar/measurements', { heightCm: 170.5, weightKg: 65, chestCm: 90.25, waistCm: 75, hipCm: 98 })
  check('PUT measurements (création) → 200', r.status === 200)
  const measures = r.json
  check('  valeurs converties en nombres', measures && measures.heightCm === 170.5 && measures.chestCm === 90.25 && measures.hipCm === 98)
  check('  aucune fuite de champ (7 clés)', JSON.stringify(keysOf(measures)) === JSON.stringify(['avatarId', 'chestCm', 'heightCm', 'hipCm', 'id', 'waistCm', 'weightKg']))

  r = await request('GET', '/api/avatar/measurements')
  check('GET measurements → 200', r.status === 200 && r.json.heightCm === 170.5)

  // --- Remplacement intégral. ---
  r = await request('PUT', '/api/avatar/measurements', { heightCm: 180, weightKg: null, chestCm: null, waistCm: null, hipCm: null })
  check('PUT measurements (remplacement) → 200', r.status === 200 && r.json.heightCm === 180 && r.json.weightKg === null && r.json.hipCm === null)

  // --- Valeurs invalides. ---
  r = await request('PUT', '/api/avatar/measurements', { heightCm: 180 })
  check('PUT champ manquant → 400', r.status === 400)

  r = await request('PUT', '/api/avatar/measurements', { heightCm: -5, weightKg: 65, chestCm: 90, waistCm: 75, hipCm: 98 })
  check('PUT valeur négative → 400', r.status === 400)

  r = await request('PUT', '/api/avatar/measurements', { heightCm: 1000, weightKg: 65, chestCm: 90, waistCm: 75, hipCm: 98 })
  check('PUT valeur trop grande → 400', r.status === 400)

  r = await request('PUT', '/api/avatar/measurements', { heightCm: 1.234, weightKg: 65, chestCm: 90, waistCm: 75, hipCm: 98 })
  check('PUT valeur trop précise → 400', r.status === 400)

  r = await request('PUT', '/api/avatar/measurements', { heightCm: 0, weightKg: 65, chestCm: 90, waistCm: 75, hipCm: 98 })
  check('PUT valeur nulle (0) → 400', r.status === 400)

  r = await request('PUT', '/api/avatar/measurements', { heightCm: 'abc', weightKg: 65, chestCm: 90, waistCm: 75, hipCm: 98 })
  check('PUT valeur non numérique → 400', r.status === 400)

  r = await request('PUT', '/api/avatar/measurements', { heightCm: '170', weightKg: 65, chestCm: 90, waistCm: 75, hipCm: 98 })
  check('PUT valeur numérique en chaîne → 400', r.status === 400)

  // --- Null autorisé partout. ---
  r = await request('PUT', '/api/avatar/measurements', { heightCm: null, weightKg: null, chestCm: null, waistCm: null, hipCm: null })
  check('PUT tout à null → 200', r.status === 200 && r.json.heightCm === null && r.json.hipCm === null)

  // --- Suppression des mensurations. ---
  r = await request('DELETE', '/api/avatar/measurements')
  check('DELETE measurements → 204', r.status === 204)

  r = await request('DELETE', '/api/avatar/measurements')
  check('DELETE measurements (2e) → 404', r.status === 404)

  // --- Suppression de l'avatar (cascade des mensurations). ---
  r = await request('PUT', '/api/avatar/measurements', { heightCm: 170, weightKg: 65, chestCm: 90, waistCm: 75, hipCm: 98 })
  check('PUT measurements avant DELETE avatar → 200', r.status === 200)

  r = await request('DELETE', '/api/avatar')
  check('DELETE avatar → 204', r.status === 204)

  r = await request('GET', '/api/avatar')
  check('GET avatar après DELETE → 404', r.status === 404)

  r = await request('GET', '/api/avatar/measurements')
  check('GET measurements après DELETE avatar → 404 (cascade)', r.status === 404)

  r = await request('PUT', '/api/avatar/measurements', { heightCm: 170, weightKg: 65, chestCm: 90, waistCm: 75, hipCm: 98 })
  check('PUT measurements sans avatar → 404', r.status === 404)

  r = await request('DELETE', '/api/avatar')
  check('DELETE avatar (2e) → 404', r.status === 404)

  // --- Création réellement concurrente (l'avatar vient d'être supprimé). ---
  const CONCURRENT = 5
  const results = await Promise.all(
    Array.from({ length: CONCURRENT }, () => request('POST', '/api/avatar', { baseModel: 'female' })),
  )
  const createdCount = results.filter((x) => x.status === 201).length
  const conflictCount = results.filter((x) => x.status === 409).length
  check(`POST concurrents (${CONCURRENT}) → exactement 1 × 201`, createdCount === 1)
  check(`POST concurrents (${CONCURRENT}) → ${CONCURRENT - 1} × 409`, conflictCount === CONCURRENT - 1)
  await request('DELETE', '/api/avatar')

  // --- Régression : vêtements et tenues strictement inchangés. ---
  const clothesAfter = await request('GET', '/api/clothes')
  const outfitsAfter = await request('GET', '/api/outfits')
  check('GET /api/clothes (régression) → 200', clothesAfter.status === 200)
  check('GET /api/outfits (régression) → 200', outfitsAfter.status === 200)
  check('vêtements inchangés après le cycle avatar', JSON.stringify(clothesAfter.json) === JSON.stringify(clothesBefore.json))
  check('tenues inchangées après le cycle avatar', JSON.stringify(outfitsAfter.json) === JSON.stringify(outfitsBefore.json))

  console.log(`\n${failures === 0 ? 'Tous les tests passent.' : `${failures} test(s) en échec.`}`)
}

main()
  .then(() => process.exit(failures === 0 ? 0 : 1))
  .catch((error) => {
    console.error('Erreur du script :', error.message)
    process.exit(1)
  })
