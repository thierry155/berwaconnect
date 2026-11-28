import { z } from 'zod'

export const createCommentSchema = z.object({
  text: z.string().trim().min(1, 'Le commentaire ne peut pas être vide.').max(1000),
})
