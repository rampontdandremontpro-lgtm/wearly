import { Router } from 'express'
import { asyncHandler } from '../middlewares/asyncHandler.js'
import { listBrands } from '../controllers/brands.controller.js'

const router = Router()

router.get('/', asyncHandler(listBrands))

export default router
