import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import prisma from '../db/prisma.js'
import { env } from '../config/env.js'
import { authCookieName, authCookieOptions } from '../middleware/authMiddleware.js'
import { isUuid } from '../utils/ids.js'

const sessionDurationMs = 7 * 24 * 60 * 60 * 1000
const sessionDurationSeconds = sessionDurationMs / 1000

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    city: user.city,
    profileImageUrl: user.profileImageUrl || '',
    emailOrderUpdates: user.emailOrderUpdates,
  }
}

async function startSession(user, response) {
  const session = await prisma.authSession.create({
    data: {
      userId: user.id,
      expiresAt: new Date(Date.now() + sessionDurationMs),
    },
  })
  const token = jwt.sign(
    { sid: session.id },
    env.jwtSecret,
    { subject: user.id, expiresIn: sessionDurationSeconds },
  )

  response.cookie(authCookieName, token, {
    ...authCookieOptions(),
    maxAge: sessionDurationMs,
  })
}

export async function register(request, response) {
  const passwordHash = await bcrypt.hash(request.body.password, 12)
  const user = await prisma.user.create({
    data: {
      name: request.body.name,
      email: request.body.email,
      passwordHash,
      role: 'buyer',
      profileImageUrl: request.file ? `/uploads/${request.file.filename}` : '',
    },
  })

  await startSession(user, response)
  response.status(201).json({ user: publicUser(user) })
}

export async function login(request, response) {
  const user = await prisma.user.findUnique({
    where: { email: request.body.email },
    select: {
      id: true,
      name: true,
      email: true,
      passwordHash: true,
      role: true,
      city: true,
      profileImageUrl: true,
      emailOrderUpdates: true,
    },
  })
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
  const user = await prisma.user.update({
    where: { id: request.user.id },
    data: {
      ...request.body,
      ...(request.file ? { profileImageUrl: `/uploads/${request.file.filename}` } : {}),
    },
  })
  response.json({ user: publicUser(user) })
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
    if (typeof payload === 'object' && isUuid(payload?.sid) && isUuid(payload?.sub)) {
      await prisma.authSession.deleteMany({
        where: { id: payload.sid, userId: payload.sub },
      })
    }
  }

  response.clearCookie(authCookieName, authCookieOptions())
  response.status(204).end()
}
