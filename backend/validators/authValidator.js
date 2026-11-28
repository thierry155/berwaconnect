import { z } from 'zod'

const password = z
  .string()
  .min(8, 'Le mot de passe doit contenir au moins 8 caractères.')
  .max(72, 'Le mot de passe est trop long.')
  .refine((value) => Buffer.byteLength(value, 'utf8') <= 72, 'Le mot de passe est trop long.')

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Indiquez votre nom (2 caractères minimum).').max(80),
  email: z.string().trim().email('Adresse e-mail invalide.').max(254).transform((value) => value.toLowerCase()),
  password,
  role: z.enum(['buyer', 'seller']).default('buyer'),
})

export const loginSchema = z.object({
  email: z.string().trim().email('Adresse e-mail invalide.').max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(1, 'Saisissez votre mot de passe.').max(72),
})
