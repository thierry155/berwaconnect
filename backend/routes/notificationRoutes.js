import { Router } from 'express'
import { listNotifications, markNotificationRead } from '../controllers/notificationController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = Router()

router.use(requireAuth)
router.get('/', asyncHandler(listNotifications))
router.patch('/:notificationId/read', asyncHandler(markNotificationRead))

export default router
