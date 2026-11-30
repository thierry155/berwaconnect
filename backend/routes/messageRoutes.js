import { Router } from 'express'
import { getMessages, listConversations, sendMessage } from '../controllers/messageController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { validateBody } from '../middleware/validateMiddleware.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { sendMessageSchema } from '../validators/messageValidator.js'

const router = Router()
router.use(requireAuth)
router.get('/conversations', asyncHandler(listConversations))
router.get('/:userId', asyncHandler(getMessages))
router.post('/', validateBody(sendMessageSchema), asyncHandler(sendMessage))

export default router
