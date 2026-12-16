import type { ClothingWithColors, CreateClothing, UpdateClothing } from '../../../shared/types/index'
import { DEMO_USER_ID } from '../config/constants'
import { badRequest, conflict, notFound, unprocessable } from '../middlewares/AppError'
import * as categoriesRepository from '../repositories/categories.repository'
import * as brandsRepository from '../repositories/brands.repository'
import * as colorsRepository from '../repositories/colors.repository'
import * as clothesRepository from '../repositories/clothes.repository'

// ---------------------------------------------------------------------------
// Validation à l'exécution (TypeScript ne suffit pas : les données arrivent
// du réseau sous forme JSON non typé).
// ---------------------------------------------------------------------------

/** Longueurs maximales alignées sur le schéma SQL (VARCHAR). */
const MAX_NAME_LENGTH = 100
const MAX_IMAGE_URL_LENGTH = 2048
const MAX_SIZE_LENGTH = 30

/** Extensions d'image autorisées pour `imageUrl`. */
const ALLOWED_IMAGE_EXTENSIONS = /\.(jpe?g|png|gif|webp)$/i

/** Champs reconnus pour la modification partielle d'un vêtement. */
const CLOTHING_FIELDS = new Set(['name', 'categoryId', 'brandId', 'imageUrl', 'size', 'isFavorite', 'colorIds'])

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function requireNonEmptyString(value: unknown, field: string, maxLength?: number): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw badRequest(`Le champ « ${field} » est obligatoire et doit être une chaîne non vide.`)
  }
  const trimmed = value.trim()
  if (maxLength !== undefined && trimmed.length > maxLength) {
    throw badRequest(`Le champ « ${field} » dépasse ${maxLength} caractères.`)
  }
  return trimmed
}

function parsePositiveInt(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value <= 0) {
    throw badRequest(`Le champ « ${field} » doit être un entier positif.`)
  }
  return value
}

function parseColorIds(value: unknown): number[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw badRequest('Le champ « colorIds » est obligatoire et doit contenir au moins une couleur.')
  }
  const ids = value.map((v) => parsePositiveInt(v, 'colorIds'))
  if (new Set(ids).size !== ids.length) {
    throw unprocessable('Les couleurs associées doivent être uniques.', {
      colorIds: 'Aucune couleur en double n\u2019est autorisée.',
    })
  }
  return ids
}

function validateImageUrl(value: unknown): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw badRequest('Le champ « imageUrl » est obligatoire et doit être une chaîne non vide.')
  }
  const url = value.trim()
  if (url.length > MAX_IMAGE_URL_LENGTH) {
    throw badRequest(`Le champ « imageUrl » dépasse ${MAX_IMAGE_URL_LENGTH} caractères.`)
  }
  if (url.startsWith('data:image/')) return url
  const path = url.split(/[?#]/)[0]
  if (!ALLOWED_IMAGE_EXTENSIONS.test(path)) {
    throw badRequest('Le champ « imageUrl » doit pointer vers une image (jpg, jpeg, png, gif, webp).')
  }
  return url
}

/** Valide et transforme le corps d'une création de vêtement. */
function parseCreateClothing(body: unknown): CreateClothing {
  if (!isRecord(body)) throw badRequest('Le corps de la requête doit être un objet JSON.')

  const name = requireNonEmptyString(body.name, 'name', MAX_NAME_LENGTH)
  const categoryId = parsePositiveInt(body.categoryId, 'categoryId')
  const imageUrl = validateImageUrl(body.imageUrl)
  const colorIds = parseColorIds(body.colorIds)

  let brandId: number | null = null
  if (body.brandId !== undefined && body.brandId !== null) {
    brandId = parsePositiveInt(body.brandId, 'brandId')
  }

  let size: string | null = null
  if (body.size !== undefined && body.size !== null) {
    size = requireNonEmptyString(body.size, 'size', MAX_SIZE_LENGTH)
  }

  let isFavorite: boolean | undefined
  if (body.isFavorite !== undefined) {
    if (typeof body.isFavorite !== 'boolean') throw badRequest('Le champ « isFavorite » doit être un booléen.')
    isFavorite = body.isFavorite
  }

  return {
    name,
    categoryId,
    brandId,
    imageUrl,
    size,
    colorIds,
    ...(isFavorite !== undefined ? { isFavorite } : {}),
  }
}

/** Valide et transforme le corps d'une modification partielle de vêtement. */
function parseUpdateClothing(body: unknown): UpdateClothing {
  if (!isRecord(body)) throw badRequest('Le corps de la requête doit être un objet JSON.')

  const keys = Object.keys(body)
  if (keys.length === 0) throw badRequest('Le corps de la requête ne doit pas être vide.')
  if (!keys.some((key) => CLOTHING_FIELDS.has(key))) {
    throw badRequest('Aucun champ reconnu dans la requête.')
  }

  const data: UpdateClothing = {}

  if (body.name !== undefined) data.name = requireNonEmptyString(body.name, 'name', MAX_NAME_LENGTH)
  if (body.categoryId !== undefined) data.categoryId = parsePositiveInt(body.categoryId, 'categoryId')
  if (body.imageUrl !== undefined) data.imageUrl = validateImageUrl(body.imageUrl)
  if (body.colorIds !== undefined) data.colorIds = parseColorIds(body.colorIds)

  if (body.brandId !== undefined) {
    data.brandId = body.brandId === null ? null : parsePositiveInt(body.brandId, 'brandId')
  }
  if (body.size !== undefined) {
    if (body.size !== null && typeof body.size !== 'string') {
      throw badRequest('Le champ « size » doit être une chaîne ou null.')
    }
    if (typeof body.size === 'string' && body.size.length > MAX_SIZE_LENGTH) {
      throw badRequest(`Le champ « size » dépasse ${MAX_SIZE_LENGTH} caractères.`)
    }
    data.size = body.size as string | null
  }
  if (body.isFavorite !== undefined) {
    if (typeof body.isFavorite !== 'boolean') throw badRequest('Le champ « isFavorite » doit être un booléen.')
    data.isFavorite = body.isFavorite
  }

  return data
}

// ---------------------------------------------------------------------------
// Vérification des références (existence en base).
// ---------------------------------------------------------------------------

async function assertCategoryExists(categoryId: number): Promise<void> {
  if (!(await categoriesRepository.exists(categoryId))) {
    throw unprocessable('Catégorie inexistante.', { categoryId: `La catégorie ${categoryId} n'existe pas.` })
  }
}

async function assertBrandExists(brandId: number): Promise<void> {
  if (!(await brandsRepository.exists(brandId))) {
    throw unprocessable('Marque inexistante.', { brandId: `La marque ${brandId} n'existe pas.` })
  }
}

async function assertColorsExist(colorIds: number[]): Promise<void> {
  const existing = await colorsRepository.findExisting(colorIds)
  const missing = colorIds.filter((id) => !existing.includes(id))
  if (missing.length > 0) {
    throw unprocessable('Couleur(s) inexistante(s).', { colorIds: `Couleurs inconnues : ${missing.join(', ')}` })
  }
}

// ---------------------------------------------------------------------------
// Règles métier / orchestration.
// ---------------------------------------------------------------------------

/** Liste les vêtements du compte de démonstration (filtre optionnel par catégorie). */
export async function list(categoryId?: number): Promise<ClothingWithColors[]> {
  return clothesRepository.findAll(categoryId)
}

/** Retourne un vêtement ou lève une erreur 404. */
export async function getById(id: number): Promise<ClothingWithColors> {
  const clothing = await clothesRepository.findById(id)
  if (!clothing) throw notFound('Vêtement introuvable.')
  return clothing
}

/** Crée un vêtement après validation et vérification des références. */
export async function create(body: unknown): Promise<ClothingWithColors> {
  const data = parseCreateClothing(body)

  await assertCategoryExists(data.categoryId)
  if (data.brandId !== null) await assertBrandExists(data.brandId)
  await assertColorsExist(data.colorIds)

  const id = await clothesRepository.create(data, DEMO_USER_ID)
  const created = await clothesRepository.findById(id)
  if (!created) throw new Error('Impossible de relire le vêtement créé.')
  return created
}

/** Modifie partiellement un vêtement après validation et vérification des références. */
export async function update(id: number, body: unknown): Promise<ClothingWithColors> {
  const data = parseUpdateClothing(body)

  if (!(await clothesRepository.findById(id))) throw notFound('Vêtement introuvable.')

  if (data.categoryId !== undefined) await assertCategoryExists(data.categoryId)
  if (data.brandId !== undefined && data.brandId !== null) await assertBrandExists(data.brandId)
  if (data.colorIds !== undefined) await assertColorsExist(data.colorIds)

  const updated = await clothesRepository.update(id, data, DEMO_USER_ID)
  if (!updated) throw notFound('Vêtement introuvable.')

  const result = await clothesRepository.findById(id)
  if (!result) throw new Error('Impossible de relire le vêtement modifié.')
  return result
}

/** Supprime un vêtement (refuse si cela viderait une tenue). */
export async function remove(id: number): Promise<void> {
  const result = await clothesRepository.remove(id, DEMO_USER_ID)
  if (result.ok) return
  if (result.reason === 'not_found') throw notFound('Vêtement introuvable.')
  throw conflict('Suppression impossible : ce vêtement est le seul composant d\u2019une tenue.')
}
