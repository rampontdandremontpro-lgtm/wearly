import { Router } from 'express'
import { asyncHandler } from '../middlewares/asyncHandler'
import {
  getAvatar,
  createAvatar,
  updateAvatar,
  deleteAvatar,
  getMeasurements,
  putMeasurements,
  deleteMeasurements,
} from '../controllers/avatar.controller'

const router = Router()

router.get('/', asyncHandler(getAvatar))
router.post('/', asyncHandler(createAvatar))
router.patch('/', asyncHandler(updateAvatar))
router.delete('/', asyncHandler(deleteAvatar))
router.get('/measurements', asyncHandler(getMeasurements))
router.put('/measurements', asyncHandler(putMeasurements))
router.delete('/measurements', asyncHandler(deleteMeasurements))

export default router
