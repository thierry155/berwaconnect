import { z } from 'zod'

const categories = ['Vêtements', 'Chaussures', 'Chapeaux', 'Montres', 'Accessoires']

export const createProductSchema = z.object({
  title: z.string().trim().min(2, 'Le titre doit contenir au moins 2 caractères.').max(100),
  category: z.enum(categories),
  description: z.string().trim().min(5, 'La description doit contenir au moins 5 caractères.').max(2000),
  price: z.coerce.number().int().min(0).max(1000000000),
  stock: z.coerce.number().int().min(0).max(1000000),
  phone: z.string().trim().min(6, 'Le numéro de téléphone est requis.').max(30),
  contactEmail: z.string().trim().email('Adresse e-mail invalide.').max(254).transform((value) => value.toLowerCase()),
  workplace: z.string().trim().min(2, 'Le lieu de travail est requis.').max(120),
  imageUrl: z
    .string()
    .trim()
    .max(2048)
    .default('')
    .refine((value) => !value || /^https:\/\//i.test(value), 'La photo doit utiliser une adresse HTTPS.'),
})
