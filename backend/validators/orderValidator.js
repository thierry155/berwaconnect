import { z } from 'zod'

const paymentMethods = ['lumicash', 'ecocash', 'ihela', 'cash_on_delivery']

export const createOrderSchema = z.object({
  sellerId: z.string().regex(/^[a-f\d]{24}$/i, 'Vendeur invalide.'),
  shippingAddress: z.string().trim().min(5, 'Indiquez une adresse complète.').max(500),
  method: z.enum(paymentMethods),
  phone: z.string().trim().max(30).default(''),
  transactionReference: z.string().trim().max(100).default(''),
}).superRefine((value, context) => {
  if (value.method !== 'cash_on_delivery' && !value.phone) {
    context.addIssue({ code: 'custom', message: 'Indiquez le numéro utilisé pour le paiement mobile.', path: ['phone'] })
  }
  if (value.method !== 'cash_on_delivery' && !value.transactionReference) {
    context.addIssue({ code: 'custom', message: 'Indiquez la référence de la transaction mobile.', path: ['transactionReference'] })
  }
})
