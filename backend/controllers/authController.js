import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import AuthSession from '../models/AuthSession.js'
import User from '../models/User.js'
import { env } from '../config/env.js'
import { authCookieName, authCookieOptions } from '../middleware/authMiddleware.js'

const sessionDurationMs = 7 * 24 * 60 * 60 * 1000
const sessionDurationSeconds = sessionDurationMs / 1000

function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    city: user.city,
    profileImageUrl: user.profileImageUrl || '',
    emailOrderUpdates: user.emailOrderUpdates,
  }
}

async function startSession(user, response) {
  const session = await AuthSession.create({
    user: user._id,
    expiresAt: new Date(Date.now() + sessionDurationMs),
  })
  const token = jwt.sign(
    { sid: session._id.toString() },
    env.jwtSecret,
    { subject: user._id.toString(), expiresIn: sessionDurationSeconds },
  )

  response.cookie(authCookieName, token, {
    ...authCookieOptions(),
    maxAge: sessionDurationMs,
  })
}

export async function register(request, response) {
  const passwordHash = await bcrypt.hash(request.body.password, 12)
  const user = await User.create({
    name: request.body.name,
    email: request.body.email,
    passwordHash,
    role: request.body.role,
    profileImageUrl: request.file ? `/uploads/${request.file.filename}` : '',
  })

  await startSession(user, response)
  response.status(201).json({ user: publicUser(user) })
}

export async function login(request, response) {
  const user = await User.findOne({ email: request.body.email }).select('+passwordHash')
  const passwordMatches = user && await bcrypt.compare(request.body.password, user.passwordHash)
  if (!passwordMatches) {
    return response.status(401).json({ message: 'E-mail ou mot de passe incorrect.' })
  }

  await startSession(user, response)
  return response.json({ user: publicUser(user) })
}

export async function getCurrentUser(request, response) {
  response.json({ user: publicUser(request.user) })
}

export async function updateProfile(request, response) {
  Object.assign(request.user, request.body)
  if (request.file) request.user.profileImageUrl = `/uploads/${request.file.filename}`
  await request.user.save()
  response.json({ user: publicUser(request.user) })
}

export async function logout(request, response) {
  const token = request.cookies?.[authCookieName]
  if (token) {
    let payload
    try {
      payload = jwt.verify(token, env.jwtSecret)
    } catch (error) {
      if (!(error instanceof jwt.JsonWebTokenError) && !(error instanceof jwt.TokenExpiredError)) {
        throw error
      }
    }
    if (typeof payload === 'object' && payload?.sid && payload?.sub) {
      await AuthSession.deleteOne({ _id: payload.sid, user: payload.sub })
    }
  }

  response.clearCookie(authCookieName, authCookieOptions())
  response.status(204).end()
}
