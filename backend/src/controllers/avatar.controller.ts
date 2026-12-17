import type { Request, Response } from 'express'
import * as avatarService from '../services/avatar.service'

/** GET /api/avatar — avatar du compte de démonstration. */
export async function getAvatar(_req: Request, res: Response): Promise<void> {
  res.json(await avatarService.get())
}

/** POST /api/avatar — création de l'avatar. */
export async function createAvatar(req: Request, res: Response): Promise<void> {
  res.status(201).json(await avatarService.create(req.body))
}

/** PATCH /api/avatar — modification partielle de l'avatar. */
export async function updateAvatar(req: Request, res: Response): Promise<void> {
  res.json(await avatarService.update(req.body))
}

/** DELETE /api/avatar — suppression de l'avatar. */
export async function deleteAvatar(_req: Request, res: Response): Promise<void> {
  await avatarService.remove()
  res.status(204).end()
}

/** GET /api/avatar/measurements — mensurations de l'avatar. */
export async function getMeasurements(_req: Request, res: Response): Promise<void> {
  res.json(await avatarService.getMeasurements())
}

/** PUT /api/avatar/measurements — création ou remplacement des mensurations. */
export async function putMeasurements(req: Request, res: Response): Promise<void> {
  res.json(await avatarService.putMeasurements(req.body))
}

/** DELETE /api/avatar/measurements — suppression des mensurations. */
export async function deleteMeasurements(_req: Request, res: Response): Promise<void> {
  await avatarService.removeMeasurements()
  res.status(204).end()
}
