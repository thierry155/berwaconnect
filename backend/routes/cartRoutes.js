import { Router } from 'express'
import { addCartItem, getCart, removeCartItem, updateCartItem } from '../controllers/cartController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { validateBody } from '../middleware/validateMiddleware.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { addCartItemSchema, updateCartItemSchema } from '../validators/cartValidator.js'

const router = Router()

router.use(requireAuth)
router.get('/', asyncHandler(getCart))
router.post('/items', validateBody(addCartItemSchema), asyncHandler(addCartItem))
router.patch('/items/:productId', validateBody(updateCartItemSchema), asyncHandler(updateCartItem))
router.delete('/items/:productId', asyncHandler(removeCartItem))

export default router
