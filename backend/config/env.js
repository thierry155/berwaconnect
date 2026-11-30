import dotenv from 'dotenv'
import { fileURLToPath } from 'node:url'

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) })

const port = Number(process.env.PORT ?? 5000)
const jwtSecret = process.env.JWT_SECRET
const smtpHost = process.env.SMTP_HOST
const smtpPort = Number(process.env.SMTP_PORT ?? 587)
const smtpUser = process.env.SMTP_USER
const smtpPassword = process.env.SMTP_PASSWORD
const smtpFrom = process.env.SMTP_FROM
const smtpValues = [smtpHost, smtpUser, smtpPassword, smtpFrom]

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT doit être un nombre entier compris entre 1 et 65535.')
}

if (!jwtSecret || jwtSecret.length < 32 || jwtSecret.startsWith('replace-with-')) {
  throw new Error('Configurez un JWT_SECRET aléatoire d’au moins 32 caractères dans backend/.env.')
}

if (smtpValues.some(Boolean) &&
  (!smtpValues.every(Boolean) || !Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65535)) {
  throw new Error('Configurez ensemble SMTP_HOST, SMTP_USER, SMTP_PASSWORD, SMTP_FROM et un SMTP_PORT valide.')
}

export const env = {
  port,
  clientUrl: process.env.CLIENT_URL ?? 'http://localhost:5173',
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret,
  nodeEnv: process.env.NODE_ENV ?? 'development',
  smtp: smtpHost
    ? {
        host: smtpHost,
        port: smtpPort,
        secure: process.env.SMTP_SECURE === 'true',
        user: smtpUser,
        password: smtpPassword,
        from: smtpFrom,
      }
    : null,
}
