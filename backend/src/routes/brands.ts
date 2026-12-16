import { Router } from 'express'
import { asyncHandler } from '../middlewares/asyncHandler'
import { listBrands } from '../controllers/brands.controller'

const router = Router()

router.get('/', asyncHandler(listBrands))

export default router
