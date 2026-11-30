import { Router } from 'express'
import {
  createComment,
  createProduct,
  deleteProduct,
  listComments,
  listProducts,
  setProductReaction,
  updateProduct,
} from '../controllers/productController.js'
import { optionalAuth, requireAuth } from '../middleware/authMiddleware.js'
import { requireRole } from '../middleware/roleMiddleware.js'
import { validateBody } from '../middleware/validateMiddleware.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { createCommentSchema } from '../validators/commentValidator.js'
import { createProductSchema } from '../validators/productValidator.js'
import { reactionSchema } from '../validators/reactionValidator.js'
import multer from 'multer'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import AppError from '../utils/AppError.js'

const router = Router()
const uploadsDirectory = fileURLToPath(new URL('../uploads/', import.meta.url))
fs.mkdirSync(uploadsDirectory, { recursive: true })
const upload = multer({
  storage: multer.diskStorage({
    destination: uploadsDirectory,
    filename: (_request, file, callback) => {
      callback(null, `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`)
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_request, file, callback) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      callback(new AppError(400, 'La photo doit être au format JPEG, PNG ou WebP.'))
      return
    }
    callback(null, true)
  },
})

router.get('/', optionalAuth, asyncHandler(listProducts))
router.post('/', requireAuth, requireRole('seller', 'admin'), upload.single('photo'), validateBody(createProductSchema), asyncHandler(createProduct))
router.put('/:productId/reaction', requireAuth, validateBody(reactionSchema), asyncHandler(setProductReaction))
router.patch('/:productId', requireAuth, requireRole('seller', 'admin'), upload.single('photo'), validateBody(createProductSchema), asyncHandler(updateProduct))
router.delete('/:productId', requireAuth, requireRole('seller', 'admin'), asyncHandler(deleteProduct))
router.get('/:productId/comments', asyncHandler(listComments))
router.post('/:productId/comments', requireAuth, validateBody(createCommentSchema), asyncHandler(createComment))

export default router
