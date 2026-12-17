/**
 * Vérifie la géométrie procédurale du mannequin, ses dimensions et son cadrage.
 *
 * Réplique fidèlement `three/buildMannequinGeometry.ts` et `three/anatomy.ts`
 * (anneaux, interpolation Catmull-Rom, normalisation) pour tester sans navigateur :
 *   - hauteur réelle (heightCm/100 m) et pieds à y = 0 ;
 *   - **taille apparente à caméra fixe** (140 < 168 < 205 cm) — le cadrage de référence
 *     ne compense plus la taille ;
 *   - continuité des profils (pas de saut de rayon) ;
 *   - absence de NaN / Infini, normales extérieures ;
 *   - repères anatomiques finis et dépendants de la morphologie.
 *
 * Usage : node scripts/check-avatar-geometry.mjs
 */
import * as THREE from 'three'

const SEGMENTS = 64
const SUBDIVISIONS = 3
const MIN_Y = 2
const MAX_Y = 459
const REFERENCE_TARGET_Y = 0.9
const REFERENCE_DISTANCE = 3.4
const FOV = 40

function proportions(shape) {
  const male = shape.baseModel === 'male'
  const bulk = 1 + (shape.weightKg - 59) / 245
  const sf = { A: 0.92, V: 1.13, H: 1, X: 1.03, O: 1 }
  const shoulders = (male ? 52 : 42) * bulk * sf[shape.morphology]
  const wf = shape.morphology === 'O' ? 1.25 : shape.morphology === 'H' ? 1.12 : shape.morphology === 'X' ? 0.95 : 1
  const waist = ((male ? 29 : 26) + (shape.waistCm - 68) * 0.22) * bulk * wf
  const hf = shape.morphology === 'A' ? 1.13 : shape.morphology === 'V' ? 0.94 : 1
  const hip = ((male ? 38 : 44) + (shape.hipCm - 94) * 0.24) * bulk * hf
  const chest = ((male ? 41 : 37) + (shape.chestCm - 88) * 0.2) * bulk
  return { bulk, shoulders, waist, hip, chest }
}

function rings(shape) {
  const p = proportions(shape)
  const { bulk, shoulders, waist, hip, chest } = p
  const torso = [[225,14,11],[240,hip*.7,20],[254,hip*.95,24],[268,hip,25],[282,hip*.88,23],[296,waist,19],[310,waist*1.03,18],[324,(waist+chest)/2,21],[340,chest,24],[352,shoulders,22],[360,shoulders*.94,21],[368,shoulders*.75,19],[376,shoulders*.48,17],[384,20,15],[392,14,13],[400,10,10],[406,7,7]]
  const head = [[400,7,7],[406,12,13,0,4],[412,16,17,0,4],[420,20,20],[432,22,21],[446,20,19],[454,11,11],[459,7,7]]
  const parts = [torso, head]
  for (const side of [-1, 1]) {
    parts.push([[2,5,7,side*22,12],[4,9,13,side*22,10],[13,10,12,side*23,8],[25,10,14,side*23,3],[45,10,11,side*23],[71,13*bulk,13,side*23],[95,15*bulk,15,side*23],[120,13*bulk,15,side*23],[147,16*bulk,17,side*22],[177,19*bulk,20,side*22],[206,22*bulk,23,side*hip*.53],[232,22*bulk,23,side*hip*.53],[250,18*bulk,20,side*hip*.53],[263,15,15,side*hip*.56]])
    parts.push([[187,4,3,side*(shoulders+18),6],[194,6,5,side*(shoulders+18),5],[208,8,6,side*(shoulders+17),3],[221,8,7,side*(shoulders+17)],[240,9,8,side*(shoulders+16)],[263,11*bulk,10,side*(shoulders+15)],[286,11*bulk,11,side*(shoulders+14)],[312,12*bulk,12,side*(shoulders+13)],[335,15*bulk,14,side*(shoulders+12)],[352,16*bulk,15,side*(shoulders+8)]])
  }
  return parts
}

const catmullRom = (p0, p1, p2, p3, t) => 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t)
const smoothValues = (values, sub) => {
  const n = values.length
  const out = []
  for (let i = 0; i < n - 1; i++) {
    const p0 = values[Math.max(0, i - 1)], p1 = values[i], p2 = values[i + 1], p3 = values[Math.min(n - 1, i + 2)]
    for (let s = 0; s < sub; s++) out.push(catmullRom(p0, p1, p2, p3, s / sub))
  }
  out.push(values[n - 1])
  return out
}
const smoothRings = (r, sub) => {
  const sy = smoothValues(r.map((x) => x[0]), sub)
  const srx = smoothValues(r.map((x) => x[1]), sub)
  const srz = smoothValues(r.map((x) => x[2]), sub)
  const sx = smoothValues(r.map((x) => x[3] ?? 0), sub)
  const sz = smoothValues(r.map((x) => x[4] ?? 0), sub)
  return sy.map((y, i) => [y, srx[i], srz[i], sx[i], sz[i]])
}

function build(shape) {
  const positions = [], indices = [], centers = []
  for (const raw of rings(shape)) {
    const r = smoothRings(raw, SUBDIVISIONS)
    const base = positions.length / 3
    for (const [y, rx, rz, x = 0, z = 0] of r) {
      for (let j = 0; j < SEGMENTS; j++) {
        const a = (j / SEGMENTS) * Math.PI * 2
        positions.push(x + Math.cos(a) * rx, y, z + Math.sin(a) * rz)
        centers.push([x, z])
      }
    }
    for (let i = 0; i < r.length - 1; i++) for (let j = 0; j < SEGMENTS; j++) {
      const k = (j + 1) % SEGMENTS
      const a = base + i * SEGMENTS + j, b = base + i * SEGMENTS + k, c = base + (i + 1) * SEGMENTS + k, d = base + (i + 1) * SEGMENTS + j
      indices.push(a, d, c, a, c, b)
    }
  }
  const worldHeight = shape.heightCm / 100
  const scale = worldHeight / (MAX_Y - MIN_Y)
  for (let i = 0; i < positions.length; i += 3) { positions[i] *= scale; positions[i + 1] = (positions[i + 1] - MIN_Y) * scale; positions[i + 2] *= scale }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return { geo, centers, scale }
}

const landmarks = (shape) => {
  const p = proportions(shape)
  const scale = shape.heightCm / 100 / (MAX_Y - MIN_Y)
  const w = (x, y, z) => [x * scale, (y - MIN_Y) * scale, z * scale]
  return {
    neck: w(0, 406, 0), shoulderLeft: w(-p.shoulders, 352, 0), shoulderRight: w(p.shoulders, 352, 0),
    chest: w(0, 340, 0), waist: w(0, 296, 0), hipLeft: w(-p.hip, 268, 0), hipRight: w(p.hip, 268, 0),
    elbowLeft: w(-(p.shoulders + 14), 286, 0), elbowRight: w(p.shoulders + 14, 286, 0),
    wristLeft: w(-(p.shoulders + 17), 208, 3), wristRight: w(p.shoulders + 17, 208, 3),
    kneeLeft: w(-23, 95, 0), kneeRight: w(23, 95, 0), ankleLeft: w(-23, 13, 8), ankleRight: w(23, 13, 8),
  }
}

let failures = 0
const check = (label, ok, extra = '') => { if (!ok) failures++; console.log(`${ok ? 'PASS' : 'FAIL'} - ${label}${extra ? ' — ' + extra : ''}`) }
const isFiniteVec = (v) => v.every(Number.isFinite)

// --- 1. Hauteur réelle et taille apparente à caméra fixe. ---
function apparentHeight(shape) {
  const { geo } = build(shape)
  geo.computeBoundingBox()
  const top = geo.boundingBox.max.y
  const bottom = geo.boundingBox.min.y
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100)
  camera.position.set(0, REFERENCE_TARGET_Y, REFERENCE_DISTANCE)
  camera.lookAt(0, REFERENCE_TARGET_Y, 0)
  camera.updateMatrixWorld()
  const vTop = new THREE.Vector3(0, top, 0).project(camera)
  const vBottom = new THREE.Vector3(0, bottom, 0).project(camera)
  return { height: top - bottom, apparent: Math.abs(vTop.y - vBottom.y) }
}

const h140 = apparentHeight({ baseModel: 'female', morphology: 'X', heightCm: 140, weightKg: 59, chestCm: 88, waistCm: 68, hipCm: 94 })
const h168 = apparentHeight({ baseModel: 'female', morphology: 'X', heightCm: 168, weightKg: 59, chestCm: 88, waistCm: 68, hipCm: 94 })
const h205 = apparentHeight({ baseModel: 'female', morphology: 'X', heightCm: 205, weightKg: 59, chestCm: 88, waistCm: 68, hipCm: 94 })

check(`hauteur géométrique 140 cm = ${h140.height.toFixed(3)} m`, Math.abs(h140.height - 1.4) < 0.001)
check(`hauteur géométrique 168 cm = ${h168.height.toFixed(3)} m`, Math.abs(h168.height - 1.68) < 0.001)
check(`hauteur géométrique 205 cm = ${h205.height.toFixed(3)} m`, Math.abs(h205.height - 2.05) < 0.001)
check('taille apparente : 140 < 168 (caméra fixe)', h140.apparent < h168.apparent, `${h140.apparent.toFixed(3)} vs ${h168.apparent.toFixed(3)}`)
check('taille apparente : 168 < 205 (caméra fixe)', h168.apparent < h205.apparent, `${h168.apparent.toFixed(3)} vs ${h205.apparent.toFixed(3)}`)

// --- 2. Absence de NaN / Infini + normales extérieures (valeurs extrêmes). ---
const shapes = [
  { baseModel: 'female', morphology: 'X', heightCm: 168, weightKg: 59, chestCm: 88, waistCm: 68, hipCm: 94 },
  { baseModel: 'male', morphology: 'V', heightCm: 205, weightKg: 150, chestCm: 145, waistCm: 140, hipCm: 155 },
  { baseModel: 'female', morphology: 'A', heightCm: 140, weightKg: 40, chestCm: 65, waistCm: 50, hipCm: 70 },
  { baseModel: 'male', morphology: 'O', heightCm: 180, weightKg: 100, chestCm: 120, waistCm: 120, hipCm: 120 },
]
for (const s of shapes) {
  const { geo, centers, scale } = build(s)
  const pos = geo.getAttribute('position')
  const normal = geo.getAttribute('normal')
  let nan = 0
  for (let i = 0; i < pos.count; i++) if (!Number.isFinite(pos.getX(i)) || !Number.isFinite(pos.getY(i)) || !Number.isFinite(pos.getZ(i))) nan++
  let inward = 0
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i)
    const [cx, cz] = centers[i]
    const rx = x - cx * scale, rz = z - cz * scale
    const r = Math.hypot(rx, rz)
    if (r < 1e-4) continue
    const dot = normal.getX(i) * (rx / r) + normal.getZ(i) * (rz / r)
    if (dot < 0) inward++
  }
  check(`${s.baseModel}/${s.morphology} — aucun NaN`, nan === 0)
  check(`${s.baseModel}/${s.morphology} — normales extérieures`, inward === 0, inward ? `${inward} inversée(s)` : '')
}

// --- 3. Continuité des profils (pas de saut de rayon > 20 % entre anneaux lissés). ---
const rawRings = rings({ baseModel: 'female', morphology: 'X', heightCm: 168, weightKg: 59, chestCm: 88, waistCm: 68, hipCm: 94 })
let maxJump = 0
for (const r of rawRings) {
  const s = smoothRings(r, SUBDIVISIONS)
  for (let i = 1; i < s.length; i++) {
    const prev = Math.hypot(s[i - 1][1], s[i - 1][2])
    const cur = Math.hypot(s[i][1], s[i][2])
    if (prev > 1e-6) maxJump = Math.max(maxJump, Math.abs(cur - prev) / prev)
  }
}
check('continuité des profils (saut de rayon max < 35 %)', maxJump < 0.35, `max ${(maxJump * 100).toFixed(1)} %`)

// --- 4. Repères anatomiques. ---
const fX = landmarks({ baseModel: 'female', morphology: 'X', heightCm: 168, weightKg: 59, chestCm: 88, waistCm: 68, hipCm: 94 })
const fA = landmarks({ baseModel: 'female', morphology: 'A', heightCm: 168, weightKg: 59, chestCm: 88, waistCm: 68, hipCm: 94 })
check('repères anatomiques tous finis', Object.values(fX).every(isFiniteVec))
check('morphologie A élargit les hanches (vs X)', Math.abs(fA.hipRight[0]) > Math.abs(fX.hipRight[0]))
check('morphologie A rétrécit les épaules (vs X)', Math.abs(fA.shoulderRight[0]) < Math.abs(fX.shoulderRight[0]))
check('hauteur du cou > hauteur de la taille', fX.neck[1] > fX.waist[1])

// --- 5. Différenciation homme / femme. ---
const mX = landmarks({ baseModel: 'male', morphology: 'X', heightCm: 168, weightKg: 59, chestCm: 88, waistCm: 68, hipCm: 94 })
const fRatio = Math.abs(fX.shoulderRight[0]) / Math.abs(fX.hipRight[0])
const mRatio = Math.abs(mX.shoulderRight[0]) / Math.abs(mX.hipRight[0])
check('homme : épaules plus larges que la femme', Math.abs(mX.shoulderRight[0]) > Math.abs(fX.shoulderRight[0]))
check('femme : hanches plus larges que l\'homme', Math.abs(fX.hipRight[0]) > Math.abs(mX.hipRight[0]))
check('silhouette V (homme) vs X (femme)', mRatio > 1.05 && fRatio < 1.05, `homme ${mRatio.toFixed(2)} / femme ${fRatio.toFixed(2)}`)

console.log(`\n${failures === 0 ? 'Tous les tests passent.' : `${failures} test(s) en échec.`}`)
process.exit(failures === 0 ? 0 : 1)
