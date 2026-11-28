import { z } from 'zod'

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Indiquez votre nom (2 caractères minimum).').max(80).optional(),
  city: z.string().trim().min(2, 'Indiquez une ville valide.').max(80).optional(),
  emailOrderUpdates: z.preprocess(
    (value) => value === 'true' ? true : value === 'false' ? false : value,
    z.boolean(),
  ).optional(),
}).refine((value) => Object.keys(value).length > 0, 'Modifiez au moins un champ du profil.')
