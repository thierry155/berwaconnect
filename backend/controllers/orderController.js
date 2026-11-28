import mongoose from 'mongoose'
import Cart from '../models/Cart.js'
import Notification from '../models/Notification.js'
import Order from '../models/Order.js'
import Payment from '../models/Payment.js'
import Product from '../models/Product.js'
import User from '../models/User.js'
import AppError from '../utils/AppError.js'
import { deliverNotificationEmail } from '../services/notificationService.js'

const paymentLabels = {
  lumicash: 'Lumicash',
  ecocash: 'EcoCash',
  ihela: 'Ihela',
  cash_on_delivery: 'Paiement à la livraison',
}

async function loadOrdersForUser(userId, role) {
  const query = role === 'seller' ? { seller: userId } : { buyer: userId }
  const orders = await Order.find(query)
    .sort({ createdAt: -1 })
    .populate('buyer', 'name city')
    .populate('seller', 'name city')
    .lean()
  const payments = await Payment.find({ order: { $in: orders.map((order) => order._id) } }).lean()
  const paymentByOrder = new Map(payments.map((payment) => [payment.order.toString(), payment]))
  return orders.map((order) => ({ ...order, payment: paymentByOrder.get(order._id.toString()) ?? null }))
}

export async function listOrders(request, response) {
  const [orders, sellerOrders] = await Promise.all([
    loadOrdersForUser(request.user._id, 'buyer'),
    request.user.role === 'seller'
      ? loadOrdersForUser(request.user._id, 'seller')
      : Promise.resolve([]),
  ])
  response.json({ orders, sellerOrders })
}

export async function createOrder(request, response) {
  const session = await mongoose.startSession()
  let orderId
  let notificationIds = []

  try {
    await session.withTransaction(async () => {
      orderId = undefined
      notificationIds = []

      const cart = await Cart.findOne({ user: request.user._id }).session(session)
      if (!cart?.items.length) throw new AppError(400, 'Votre panier est vide.')

      const products = await Product.find({
        _id: { $in: cart.items.map((item) => item.product) },
      }).session(session)
      const productById = new Map(products.map((product) => [product._id.toString(), product]))
      const sellerId = request.body.sellerId
      const items = cart.items
        .map((item) => ({ cartItem: item, product: productById.get(item.product.toString()) }))
        .filter(({ product }) => product?.seller.toString() === sellerId)

      if (!items.length) throw new AppError(400, 'Aucun article de ce vendeur dans votre panier.')
      if (items.some(({ product }) => product.seller.toString() === request.user._id.toString())) {
        throw new AppError(400, 'Vous ne pouvez pas commander vos propres annonces.')
      }

      const seller = await User.findById(sellerId).session(session)
      if (!seller || seller.role !== 'seller') throw new AppError(404, 'Vendeur introuvable.')

      const orderItems = []
      for (const { cartItem, product } of items) {
        const reserved = await Product.findOneAndUpdate(
          { _id: product._id, seller: sellerId, stock: { $gte: cartItem.quantity } },
          { $inc: { stock: -cartItem.quantity } },
          { new: true, session },
        )
        if (!reserved) {
          throw new AppError(409, `Stock insuffisant pour « ${product.title} ».`)
        }
        orderItems.push({
          product: product._id,
          title: product.title,
          quantity: cartItem.quantity,
          unitPrice: product.price,
        })
      }

      const total = orderItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
      const [order] = await Order.create(
        [{
          buyer: request.user._id,
          seller: seller._id,
          items: orderItems,
          total,
          shippingAddress: request.body.shippingAddress,
        }],
        { session, ordered: true },
      )
      await Payment.create(
        [{
          order: order._id,
          buyer: request.user._id,
          seller: seller._id,
          method: request.body.method,
          amount: total,
          phone: request.body.phone,
          transactionReference: request.body.transactionReference,
        }],
        { session, ordered: true },
      )
      await Cart.updateOne(
        { user: request.user._id },
        { $pull: { items: { product: { $in: items.map(({ product }) => product._id) } } } },
        { session },
      )

      const notificationDocs = await Notification.create(
        [
          {
            user: seller._id,
            type: 'order',
            title: 'Nouvelle commande reçue',
            message: `${request.user.name} a passé une commande de ${total.toLocaleString('fr-FR')} FBu.`,
            order: order._id,
          },
          {
            user: request.user._id,
            type: 'order',
            title: 'Commande envoyée au vendeur',
            message: `Votre commande de ${total.toLocaleString('fr-FR')} FBu a été enregistrée. Paiement : ${paymentLabels[request.body.method]}.`,
            order: order._id,
          },
        ],
        { session, ordered: true },
      )
      orderId = order._id
      notificationIds = notificationDocs.map((notification) => notification._id)
    })
  } finally {
    await session.endSession()
  }

  const emailStatuses = await Promise.all(notificationIds.map(deliverNotificationEmail))
  const [order, payment] = await Promise.all([
    Order.findById(orderId).populate('seller', 'name city').lean(),
    Payment.findOne({ order: orderId }).lean(),
  ])
  response.status(201).json({
    order: { ...order, payment },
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
  if (!mongoose.isValidObjectId(request.params.orderId)) {
    throw new AppError(400, 'Identifiant de commande invalide.')
  }

  const session = await mongoose.startSession()
  let notificationId
  let alreadyConfirmed = false
  try {
    await session.withTransaction(async () => {
      notificationId = undefined
      const order = await Order.findOne({
        _id: request.params.orderId,
        seller: request.user._id,
      }).session(session)
      if (!order) throw new AppError(404, 'Commande introuvable.')

      const payment = await Payment.findOne({ order: order._id }).session(session)
      if (!payment) throw new AppError(404, 'Paiement introuvable.')
      if (payment.status === 'confirmed') {
        alreadyConfirmed = true
        return
      }

      payment.status = 'confirmed'
      payment.confirmedBy = request.user._id
      payment.confirmedAt = new Date()
      order.status = 'processing'
      await payment.save({ session })
      await order.save({ session })

      const [notification] = await Notification.create(
        [{
          user: order.buyer,
          type: 'payment',
          title: 'Paiement confirmé',
          message: `Le vendeur a confirmé le paiement de votre commande (${payment.amount.toLocaleString('fr-FR')} FBu).`,
          order: order._id,
        }],
        { session },
      )
      notificationId = notification._id
    })
  } finally {
    await session.endSession()
  }

  const emailStatus = notificationId
    ? await deliverNotificationEmail(notificationId)
    : 'disabled'
  const order = await Order.findById(request.params.orderId)
    .populate('buyer', 'name city')
    .populate('seller', 'name city')
    .lean()
  const payment = await Payment.findOne({ order: request.params.orderId }).lean()
  response.json({ order: { ...order, payment }, alreadyConfirmed, emailStatus })
}
