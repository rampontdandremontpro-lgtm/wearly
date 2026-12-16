import type { Request, Response } from 'express'
import * as clothesService from '../services/clothes.service.js'
import { badRequest } from '../middlewares/AppError.js'

/** Extrait et valide un identifiant de paramètre d'URL (entier positif). */
function parseIdParam(raw: string): number {
  const id = Number(raw)
  if (!Number.isInteger(id) || id <= 0) {
    throw badRequest('L\u2019identifiant doit être un entier positif.')
  }
  return id
}

/** GET /api/clothes — liste des vêtements (filtre optionnel `categoryId`). */
export async function listClothes(req: Request, res: Response): Promise<void> {
  let categoryId: number | undefined
  if (req.query.categoryId !== undefined) {
    const value = Number(req.query.categoryId)
    if (!Number.isInteger(value) || value <= 0) {
      throw badRequest('Le paramètre « categoryId » doit être un entier positif.')
    }
    categoryId = value
  }
  const clothes = await clothesService.list(categoryId)
  res.json(clothes)
}

/** GET /api/clothes/:id — détail d'un vêtement. */
export async function getClothing(req: Request, res: Response): Promise<void> {
  const clothing = await clothesService.getById(parseIdParam(req.params.id))
  res.json(clothing)
}

/** POST /api/clothes — création d'un vêtement. */
export async function createClothing(req: Request, res: Response): Promise<void> {
  const clothing = await clothesService.create(req.body)
  res.status(201).json(clothing)
}

/** PATCH /api/clothes/:id — modification partielle d'un vêtement. */
export async function updateClothing(req: Request, res: Response): Promise<void> {
  const clothing = await clothesService.update(parseIdParam(req.params.id), req.body)
  res.json(clothing)
}

/** DELETE /api/clothes/:id — suppression d'un vêtement. */
export async function deleteClothing(req: Request, res: Response): Promise<void> {
  await clothesService.remove(parseIdParam(req.params.id))
  res.status(204).end()
}
