import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import AuthSession from '../models/AuthSession.js'
import User from '../models/User.js'
import AppError from '../utils/AppError.js'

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

  if (typeof payload !== 'object' || !payload.sub || !payload.sid) return null

  const session = await AuthSession.findOne({
    _id: payload.sid,
    user: payload.sub,
    expiresAt: { $gt: new Date() },
  })
  if (!session) return null

  const user = await User.findById(payload.sub).select('_id name email role city emailOrderUpdates profileImageUrl')
  return user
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
