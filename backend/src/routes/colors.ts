import { Router } from 'express'
import { asyncHandler } from '../middlewares/asyncHandler'
import { listColors } from '../controllers/colors.controller'

const router = Router()

router.get('/', asyncHandler(listColors))

export default router
