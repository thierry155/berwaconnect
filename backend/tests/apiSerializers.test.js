import test from 'node:test'
import assert from 'node:assert/strict'
import {
  serializeCart,
  serializeMessage,
  serializeOrder,
  serializeProduct,
} from '../utils/apiSerializers.js'
import { isUuid } from '../utils/ids.js'

test('product serialization keeps the existing public Mongo-style identifiers', () => {
  const product = serializeProduct({
    id: 'product-id',
    sellerId: 'seller-id',
    title: 'Veste',
    seller: { id: 'seller-id', name: 'Vendeuse' },
  })

  assert.equal(product._id, 'product-id')
  assert.equal(product.seller._id, 'seller-id')
  assert.equal('sellerId' in product, false)
})

test('cart serialization returns an empty cart when none exists', () => {
  assert.deepEqual(serializeCart(null), { id: undefined, items: [] })
})

test('order serialization maps normalized records to the existing API shape', () => {
  const order = serializeOrder({
    id: 'order-id',
    buyerId: 'buyer-id',
    sellerId: 'seller-id',
    buyer: { id: 'buyer-id', name: 'Client' },
    seller: { id: 'seller-id', name: 'Vendeuse' },
    items: [{ id: 'line-id', productId: 'product-id', position: 0, title: 'Veste' }],
    payment: {
      id: 'payment-id',
      orderId: 'order-id',
      buyerId: 'buyer-id',
      sellerId: 'seller-id',
      confirmedById: null,
      status: 'pending',
    },
  })

  assert.equal(order._id, 'order-id')
  assert.equal(order.items[0]._id, 'line-id')
  assert.equal(order.items[0].product, 'product-id')
  assert.equal('position' in order.items[0], false)
  assert.equal(order.payment._id, 'payment-id')
  assert.equal(order.payment.order, 'order-id')
})

test('message serialization exposes participant identifiers in the existing shape', () => {
  const message = serializeMessage({
    id: 'message-id',
    senderId: 'sender-id',
    recipientId: 'recipient-id',
    sender: { id: 'sender-id', name: 'Client' },
    recipient: { id: 'recipient-id', name: 'Vendeuse' },
    text: 'Bonjour',
  })

  assert.equal(message._id, 'message-id')
  assert.equal(message.sender._id, 'sender-id')
  assert.equal(message.recipient._id, 'recipient-id')
  assert.equal('senderId' in message, false)
})

test('UUID validation accepts PostgreSQL IDs and rejects legacy Mongo IDs', () => {
  assert.equal(isUuid('123e4567-e89b-12d3-a456-426614174000'), true)
  assert.equal(isUuid('507f1f77bcf86cd799439011'), false)
})
