import nodemailer from 'nodemailer'
import { env } from '../config/env.js'

export async function sendEmail({ to, subject, text }) {
  if (!env.smtp) return { status: 'not_configured' }

  const transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.secure,
    auth: { user: env.smtp.user, pass: env.smtp.password },
  })

  await transporter.sendMail({
    from: env.smtp.from,
    to,
    subject,
    text,
  })
  return { status: 'sent' }
}
