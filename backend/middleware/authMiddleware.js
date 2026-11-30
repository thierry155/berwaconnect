import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import prisma from '../db/prisma.js'
import AppError from '../utils/AppError.js'
import { isUuid } from '../utils/ids.js'

export const authCookieName = 'berwaconnect_session'

export function authCookieOptions() {
  const production = env.nodeEnv === 'production'
  return {
    httpOnly: true,
    secure: production,
    sameSite: production ? 'none' : 'lax',
    path: '/api',
  }
}

async function findSessionUser(request) {
  const token = request.cookies?.[authCookieName]
  if (!token) return null

  let payload
  try {
    payload = jwt.verify(token, env.jwtSecret)
  } catch {
    return null
  }

  if (typeof payload !== 'object' || !isUuid(payload.sub) || !isUuid(payload.sid)) return null

  const session = await prisma.authSession.findFirst({
    where: {
      id: payload.sid,
      userId: payload.sub,
      expiresAt: { gt: new Date() },
    },
  })
  if (!session) return null

  return prisma.user.findUnique({
    where: { id: payload.sub },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      city: true,
      emailOrderUpdates: true,
      profileImageUrl: true,
    },
  })
}

export async function requireAuth(request, _response, next) {
  const user = await findSessionUser(request)
  if (!user) return next(new AppError(401, 'Connectez-vous pour continuer.'))

  request.user = user
  return next()
}

export async function optionalAuth(request, _response, next) {
  const user = await findSessionUser(request)
  if (user) request.user = user
  return next()
}
