import type { Request, Response } from 'express'
import * as brandsRepository from '../repositories/brands.repository.js'

/** GET /api/brands — liste toutes les marques. */
export async function listBrands(_req: Request, res: Response): Promise<void> {
  const brands = await brandsRepository.findAll()
  res.json(brands)
}
