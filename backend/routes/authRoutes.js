import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { getCurrentUser, login, logout, register, updateProfile } from '../controllers/authController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { validateBody } from '../middleware/validateMiddleware.js'
import { loginSchema, registerSchema } from '../validators/authValidator.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { profileSchema } from '../validators/profileValidator.js'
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
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Trop de tentatives. Réessayez dans quelques minutes.' },
})

router.post('/register', authLimiter, upload.single('profilePhoto'), validateBody(registerSchema), asyncHandler(register))
router.post('/login', authLimiter, validateBody(loginSchema), asyncHandler(login))
router.post('/logout', asyncHandler(logout))
router.get('/me', requireAuth, asyncHandler(getCurrentUser))
router.patch('/profile', requireAuth, upload.single('profilePhoto'), validateBody(profileSchema), asyncHandler(updateProfile))

export default router
