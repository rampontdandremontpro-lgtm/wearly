import { Router } from 'express'
import { asyncHandler } from '../middlewares/asyncHandler.js'
import { listColors } from '../controllers/colors.controller.js'

const router = Router()

router.get('/', asyncHandler(listColors))

export default router
