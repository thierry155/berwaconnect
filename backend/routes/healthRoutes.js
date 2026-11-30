import { Router } from 'express'
import prisma from '../db/prisma.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = Router()

router.get('/', asyncHandler(async (_request, response) => {
  await prisma.$queryRaw`SELECT 1`
  response.json({
    status: 'ok',
    database: 'connected',
  })
}))

export default router
