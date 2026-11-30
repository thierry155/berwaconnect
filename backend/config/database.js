import prisma from '../db/prisma.js'

export async function connectDatabase() {
  await prisma.$connect()
  console.log('Connexion à PostgreSQL établie.')
}
