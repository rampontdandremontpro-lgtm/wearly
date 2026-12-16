import { Router } from 'express'
import { asyncHandler } from '../middlewares/asyncHandler.js'
import { listCategories } from '../controllers/categories.controller.js'

const router = Router()

router.get('/', asyncHandler(listCategories))

export default router
