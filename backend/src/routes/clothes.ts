import { Router } from 'express'
import { asyncHandler } from '../middlewares/asyncHandler.js'
import {
  listClothes,
  getClothing,
  createClothing,
  updateClothing,
  deleteClothing,
} from '../controllers/clothes.controller.js'

const router = Router()

router.get('/', asyncHandler(listClothes))
router.get('/:id', asyncHandler(getClothing))
router.post('/', asyncHandler(createClothing))
router.patch('/:id', asyncHandler(updateClothing))
router.delete('/:id', asyncHandler(deleteClothing))

export default router
