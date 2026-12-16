import { Router } from 'express'
import { asyncHandler } from '../middlewares/asyncHandler'
import {
  listOutfits,
  getOutfit,
  createOutfit,
  updateOutfit,
  deleteOutfit,
} from '../controllers/outfits.controller'

const router = Router()

router.get('/', asyncHandler(listOutfits))
router.get('/:id', asyncHandler(getOutfit))
router.post('/', asyncHandler(createOutfit))
router.patch('/:id', asyncHandler(updateOutfit))
router.delete('/:id', asyncHandler(deleteOutfit))

export default router
