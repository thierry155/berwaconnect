import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'
import { env } from '../config/env.js'

if (!env.databaseUrl) {
  throw new Error('Définissez DATABASE_URL dans backend/.env pour vous connecter à PostgreSQL.')
}

const prisma = globalThis.prismaClient || new PrismaClient({
  adapter: new PrismaPg({ connectionString: env.databaseUrl }),
})

if (process.env.NODE_ENV !== 'production') {
  globalThis.prismaClient = prisma
}

export default prisma
