import test from 'node:test'
import assert from 'node:assert/strict'
import { registerSchema } from '../validators/authValidator.js'
import { sendMessageSchema } from '../validators/messageValidator.js'
import { createProductSchema } from '../validators/productValidator.js'

test('public registration cannot assign a privileged role', () => {
  const result = registerSchema.parse({
    name: 'Client Test',
    email: 'CLIENT@example.com',
    password: 'mot-de-passe-valide',
    role: 'admin',
  })

  assert.equal(result.email, 'client@example.com')
  assert.equal('role' in result, false)
})

test('message validation trims text and requires a UUID recipient', () => {
  const valid = sendMessageSchema.parse({
    recipientId: '123e4567-e89b-12d3-a456-426614174000',
    text: '  Bonjour  ',
  })
  assert.equal(valid.text, 'Bonjour')
  assert.equal(
    sendMessageSchema.safeParse({ recipientId: '507f1f77bcf86cd799439011', text: 'Bonjour' }).success,
    false,
  )
})

test('product validation normalizes the contact email for PostgreSQL storage', () => {
  const product = createProductSchema.parse({
    title: 'Veste',
    category: 'Vêtements',
    description: 'Une belle veste',
    price: '12000',
    stock: '3',
    phone: '12345678',
    contactEmail: 'SELLER@example.com',
    workplace: 'Bujumbura',
  })

  assert.equal(product.contactEmail, 'seller@example.com')
})
