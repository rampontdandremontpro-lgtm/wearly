import type { Request, Response } from 'express'
import * as outfitsService from '../services/outfits.service'
import { parseIdParam } from '../validators/helpers'

/** GET /api/outfits — liste des tenues. */
export async function listOutfits(_req: Request, res: Response): Promise<void> {
  const outfits = await outfitsService.list()
  res.json(outfits)
}

/** GET /api/outfits/:id — détail d'une tenue. */
export async function getOutfit(req: Request, res: Response): Promise<void> {
  const outfit = await outfitsService.getById(parseIdParam(req.params.id))
  res.json(outfit)
}

/** POST /api/outfits — création d'une tenue. */
export async function createOutfit(req: Request, res: Response): Promise<void> {
  const outfit = await outfitsService.create(req.body)
  res.status(201).json(outfit)
}

/** PATCH /api/outfits/:id — modification partielle d'une tenue. */
export async function updateOutfit(req: Request, res: Response): Promise<void> {
  const outfit = await outfitsService.update(parseIdParam(req.params.id), req.body)
  res.json(outfit)
}

/** DELETE /api/outfits/:id — suppression d'une tenue. */
export async function deleteOutfit(req: Request, res: Response): Promise<void> {
  await outfitsService.remove(parseIdParam(req.params.id))
  res.status(204).end()
}
