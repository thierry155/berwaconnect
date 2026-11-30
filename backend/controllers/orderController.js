import prisma from '../db/prisma.js'
import AppError from '../utils/AppError.js'
import { requireUuid } from '../utils/ids.js'
import { serializeOrder } from '../utils/apiSerializers.js'
import { deliverNotificationEmail } from '../services/notificationService.js'

const paymentLabels = {
  lumicash: 'Lumicash',
  ecocash: 'EcoCash',
  ihela: 'Ihela',
  cash_on_delivery: 'Paiement à la livraison',
}

const userSelect = { id: true, name: true, city: true }
const orderInclude = {
  buyer: { select: userSelect },
  seller: { select: userSelect },
  items: { orderBy: { position: 'asc' } },
  payment: true,
}

async function loadOrdersForUser(userId, role) {
  const where = role === 'seller' ? { sellerId: userId } : { buyerId: userId }
  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: orderInclude,
  })
  return orders.map(serializeOrder)
}

export async function listOrders(request, response) {
  const [orders, sellerOrders] = await Promise.all([
    loadOrdersForUser(request.user.id, 'buyer'),
    ['seller', 'admin'].includes(request.user.role)
      ? loadOrdersForUser(request.user.id, 'seller')
      : Promise.resolve([]),
  ])
  response.json({ orders, sellerOrders })
}

export async function createOrder(request, response) {
  let orderId
  let notificationIds = []
  const sellerId = request.body.sellerId

  await prisma.$transaction(async (transaction) => {
    const cart = await transaction.cart.findUnique({
      where: { userId: request.user.id },
      include: {
        items: {
          orderBy: { createdAt: 'asc' },
          include: { product: true },
        },
      },
    })
    if (!cart?.items.length) throw new AppError(400, 'Votre panier est vide.')

    const items = cart.items.filter(({ product }) => product.sellerId === sellerId)
    if (!items.length) throw new AppError(400, 'Aucun article de ce vendeur dans votre panier.')
    if (items.some(({ product }) => product.sellerId === request.user.id)) {
      throw new AppError(400, 'Vous ne pouvez pas commander vos propres annonces.')
    }

    const seller = await transaction.user.findUnique({ where: { id: sellerId } })
    if (!seller || !['seller', 'admin'].includes(seller.role)) {
      throw new AppError(404, 'Vendeur introuvable.')
    }

    const orderItems = []
    for (const { product, quantity } of items) {
      const reserved = await transaction.product.updateMany({
        where: { id: product.id, sellerId, stock: { gte: quantity } },
        data: { stock: { decrement: quantity } },
      })
      if (!reserved.count) {
        throw new AppError(409, `Stock insuffisant pour « ${product.title} ».`)
      }
      orderItems.push({
        productId: product.id,
        title: product.title,
        quantity,
        unitPrice: product.price,
        position: orderItems.length,
      })
    }

    const total = orderItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
    const order = await transaction.order.create({
      data: {
        buyerId: request.user.id,
        sellerId: seller.id,
        total,
        shippingAddress: request.body.shippingAddress,
        items: { create: orderItems },
      },
    })
    await transaction.payment.create({
      data: {
        orderId: order.id,
        buyerId: request.user.id,
        sellerId: seller.id,
        method: request.body.method,
        amount: total,
        phone: request.body.phone,
        transactionReference: request.body.transactionReference,
      },
    })
    await transaction.cartItem.deleteMany({
      where: { id: { in: items.map(({ id }) => id) } },
    })

    const orderNotification = await transaction.notification.create({
      data: {
        userId: seller.id,
        type: 'order',
        title: 'Nouvelle commande reçue',
        message: `${request.user.name} a passé une commande de ${total.toLocaleString('fr-FR')} FBu.`,
        orderId: order.id,
      },
    })
    const buyerNotification = await transaction.notification.create({
      data: {
        userId: request.user.id,
        type: 'order',
        title: 'Commande envoyée au vendeur',
        message: `Votre commande de ${total.toLocaleString('fr-FR')} FBu a été enregistrée. Paiement : ${paymentLabels[request.body.method]}.`,
        orderId: order.id,
      },
    })

    orderId = order.id
    notificationIds = [orderNotification.id, buyerNotification.id]
  })

  const emailStatuses = await Promise.all(notificationIds.map(deliverNotificationEmail))
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: orderInclude,
  })
  response.status(201).json({
    order: serializeOrder(order),
    emailStatus: emailStatuses.includes('failed')
      ? 'failed'
      : emailStatuses.includes('sent')
        ? 'sent'
        : emailStatuses.includes('not_configured')
          ? 'not_configured'
          : 'disabled',
  })
}

export async function confirmOrderPayment(request, response) {
  requireUuid(request.params.orderId, 'Identifiant de commande')
  let notificationId
  let alreadyConfirmed = false

  await prisma.$transaction(async (transaction) => {
    const order = await transaction.order.findFirst({
      where: { id: request.params.orderId, sellerId: request.user.id },
      select: { id: true, buyerId: true },
    })
    if (!order) throw new AppError(404, 'Commande introuvable.')

    const payment = await transaction.payment.findUnique({ where: { orderId: order.id } })
    if (!payment) throw new AppError(404, 'Paiement introuvable.')
    if (payment.status === 'confirmed') {
      alreadyConfirmed = true
      return
    }

    const result = await transaction.payment.updateMany({
      where: { id: payment.id, status: { not: 'confirmed' } },
      data: { status: 'confirmed', confirmedById: request.user.id, confirmedAt: new Date() },
    })
    if (!result.count) {
      const currentPayment = await transaction.payment.findUnique({ where: { id: payment.id } })
      alreadyConfirmed = currentPayment?.status === 'confirmed'
      return
    }

    await transaction.order.update({
      where: { id: order.id },
      data: { status: 'processing' },
    })
    const notification = await transaction.notification.create({
      data: {
        userId: order.buyerId,
        type: 'payment',
        title: 'Paiement confirmé',
        message: `Le vendeur a confirmé le paiement de votre commande (${payment.amount.toLocaleString('fr-FR')} FBu).`,
        orderId: order.id,
      },
    })
    notificationId = notification.id
  })

  const emailStatus = notificationId
    ? await deliverNotificationEmail(notificationId)
    : 'disabled'
  const order = await prisma.order.findUnique({
    where: { id: request.params.orderId },
    include: orderInclude,
  })
  response.json({ order: serializeOrder(order), alreadyConfirmed, emailStatus })
}
