import bcrypt from 'bcryptjs'
import { z } from 'zod'
import prisma from '../db/prisma.js'
import { env } from '../config/env.js'

const emailResult = z.string().trim().email().max(254).safeParse(process.env.ADMIN_EMAIL || '')
const email = emailResult.success ? emailResult.data.toLowerCase() : ''
const name = (process.env.ADMIN_NAME || '').trim()
const password = process.env.ADMIN_PASSWORD || ''

async function demoteOtherPrivilegedUsers(adminId) {
  await prisma.user.updateMany({
    where: { id: { not: adminId }, role: { in: ['seller', 'admin'] } },
    data: { role: 'buyer' },
  })
}

async function createOrPromoteAdmin() {
  if (!env.databaseUrl) {
    throw new Error('Définissez DATABASE_URL dans backend/.env avant de créer le compte admin.')
  }
  if (!email) throw new Error('Définissez un ADMIN_EMAIL valide dans la session PowerShell.')

  await prisma.$connect()
  let user = await prisma.user.findUnique({ where: { email } })

  if (user) {
    user = await prisma.user.update({ where: { id: user.id }, data: { role: 'admin' } })
    await demoteOtherPrivilegedUsers(user.id)
    await prisma.authSession.deleteMany({ where: { userId: user.id } })
    console.log(`Le compte ${email} est maintenant administratrice/vendeuse; les autres comptes vendeurs sont devenus clients. Reconnectez-vous avec son mot de passe habituel.`)
    return
  }

  const nameResult = z.string().trim().min(2).max(80).safeParse(name)
  const passwordResult = z.string().min(8).max(72).refine(
    (value) => Buffer.byteLength(value, 'utf8') <= 72,
  ).safeParse(password)
  if (!nameResult.success || !passwordResult.success) {
    throw new Error('Pour créer un nouveau compte, définissez ADMIN_NAME et un ADMIN_PASSWORD (8 à 72 octets).')
  }

  user = await prisma.user.create({
    data: {
      name: nameResult.data,
      email,
      passwordHash: await bcrypt.hash(passwordResult.data, 12),
      role: 'admin',
    },
  })
  await demoteOtherPrivilegedUsers(user.id)
  console.log(`Compte administratrice/vendeuse créé pour ${user.email}; les autres comptes vendeurs sont devenus clients. Connectez-vous depuis l’écran Connexion.`)
}

try {
  await createOrPromoteAdmin()
} catch (error) {
  console.error(error.message || 'Échec de la création du compte administrateur.')
  process.exitCode = 1
} finally {
  await prisma.$disconnect()
}
