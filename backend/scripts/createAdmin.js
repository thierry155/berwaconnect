import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import { z } from 'zod'
import { env } from '../config/env.js'
import AuthSession from '../models/AuthSession.js'
import User from '../models/User.js'

const emailResult = z.string().trim().email().max(254).safeParse(process.env.ADMIN_EMAIL || '')
const email = emailResult.success ? emailResult.data.toLowerCase() : ''
const name = (process.env.ADMIN_NAME || '').trim()
const password = process.env.ADMIN_PASSWORD || ''

async function createOrPromoteAdmin() {
  if (!env.mongoUri) {
    throw new Error('Définissez MONGO_URI dans backend/.env avant de créer le compte admin.')
  }
  if (!email) throw new Error('Définissez un ADMIN_EMAIL valide dans la session PowerShell.')

  await mongoose.connect(env.mongoUri)
  let user = await User.findOne({ email })

  if (user) {
    user.role = 'admin'
    await user.save()
    await AuthSession.deleteMany({ user: user._id })
    console.log(`Le compte ${email} est maintenant administrateur. Reconnectez-vous avec son mot de passe habituel.`)
    return
  }

  const nameResult = z.string().trim().min(2).max(80).safeParse(name)
  const passwordResult = z.string().min(8).max(72).refine(
    (value) => Buffer.byteLength(value, 'utf8') <= 72,
  ).safeParse(password)
  if (!nameResult.success || !passwordResult.success) {
    throw new Error('Pour créer un nouveau compte, définissez ADMIN_NAME et un ADMIN_PASSWORD (8 à 72 octets).')
  }

  user = await User.create({
    name: nameResult.data,
    email,
    passwordHash: await bcrypt.hash(passwordResult.data, 12),
    role: 'admin',
  })
  console.log(`Compte administrateur créé pour ${user.email}. Connectez-vous depuis l’écran Connexion.`)
}

try {
  await createOrPromoteAdmin()
} catch (error) {
  console.error(error.message || 'Échec de la création du compte administrateur.')
  process.exitCode = 1
} finally {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect()
}
