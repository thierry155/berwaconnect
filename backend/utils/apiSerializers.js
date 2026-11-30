function serializeRecord(record) {
  if (!record) return record
  const { id, ...fields } = record
  return { _id: id, ...fields }
}

export function serializePerson(person) {
  return serializeRecord(person)
}

export function serializeProduct(product) {
  if (!product) return product
  const fields = { ...product }
  const seller = fields.seller
  delete fields.seller
  delete fields.sellerId
  return { ...serializeRecord(fields), seller: serializePerson(seller) }
}

export function serializeCart(cart) {
  return {
    id: cart?.id,
    items: (cart?.items ?? []).map((item) => ({
      _id: item.id,
      quantity: item.quantity,
      product: serializeProduct(item.product),
    })),
  }
}

export function serializeComment(comment) {
  const fields = { ...comment }
  const author = fields.author
  const productId = fields.productId
  delete fields.author
  delete fields.authorId
  delete fields.productId
  return { ...serializeRecord(fields), product: productId, author: serializePerson(author) }
}

export function serializeMessage(message) {
  const fields = { ...message }
  const sender = fields.sender
  const recipient = fields.recipient
  delete fields.sender
  delete fields.recipient
  delete fields.senderId
  delete fields.recipientId
  return {
    ...serializeRecord(fields),
    sender: serializePerson(sender),
    recipient: serializePerson(recipient),
  }
}

export function serializeNotification(notification) {
  const fields = { ...notification }
  const userId = fields.userId
  const orderId = fields.orderId
  delete fields.userId
  delete fields.orderId
  return { ...serializeRecord(fields), user: userId, order: orderId }
}

export function serializePayment(payment) {
  if (!payment) return payment
  const fields = { ...payment }
  const orderId = fields.orderId
  const buyerId = fields.buyerId
  const sellerId = fields.sellerId
  const confirmedById = fields.confirmedById
  delete fields.orderId
  delete fields.buyerId
  delete fields.sellerId
  delete fields.confirmedById
  return {
    ...serializeRecord(fields),
    order: orderId,
    buyer: buyerId,
    seller: sellerId,
    confirmedBy: confirmedById,
  }
}

export function serializeOrder(order) {
  const fields = { ...order }
  const buyer = fields.buyer
  const seller = fields.seller
  const items = fields.items
  const payment = fields.payment
  delete fields.buyer
  delete fields.seller
  delete fields.buyerId
  delete fields.sellerId
  delete fields.items
  delete fields.payment
  return {
    ...serializeRecord(fields),
    buyer: serializePerson(buyer),
    seller: serializePerson(seller),
    items: items.map((orderItem) => {
      const item = { ...orderItem }
      const productId = item.productId
      delete item.productId
      delete item.position
      return { ...serializeRecord(item), product: productId }
    }),
    payment: serializePayment(payment),
  }
}
