import type { Request, Response } from 'express'
import * as colorsRepository from '../repositories/colors.repository.js'

/** GET /api/colors — liste toutes les couleurs. */
export async function listColors(_req: Request, res: Response): Promise<void> {
  const colors = await colorsRepository.findAll()
  res.json(colors)
}
