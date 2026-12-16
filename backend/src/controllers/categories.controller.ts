import type { Request, Response } from 'express'
import * as categoriesRepository from '../repositories/categories.repository.js'

/** GET /api/categories — liste toutes les catégories. */
export async function listCategories(_req: Request, res: Response): Promise<void> {
  const categories = await categoriesRepository.findAll()
  res.json(categories)
}
