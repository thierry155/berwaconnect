import { Router } from 'express'
import { confirmOrderPayment, createOrder, listOrders } from '../controllers/orderController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { requireRole } from '../middleware/roleMiddleware.js'
import { validateBody } from '../middleware/validateMiddleware.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { createOrderSchema } from '../validators/orderValidator.js'

const router = Router()

router.use(requireAuth)
router.get('/', asyncHandler(listOrders))
router.post('/', validateBody(createOrderSchema), asyncHandler(createOrder))
router.post('/:orderId/confirm-payment', requireRole('seller', 'admin'), asyncHandler(confirmOrderPayment))

export default router
