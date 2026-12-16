import { Router } from 'express'
import { asyncHandler } from '../middlewares/asyncHandler'
import { listCategories } from '../controllers/categories.controller'

const router = Router()

router.get('/', asyncHandler(listCategories))

export default router
