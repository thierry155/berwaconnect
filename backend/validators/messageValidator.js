import { z } from 'zod'

export const sendMessageSchema = z.object({
  recipientId: z.string().uuid('Destinataire invalide.'),
  text: z.string().trim().min(1, 'Le message ne peut pas être vide.').max(2000),
})
