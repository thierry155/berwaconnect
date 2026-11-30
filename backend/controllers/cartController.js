import prisma from '../db/prisma.js'
import AppError from '../utils/AppError.js'
import { requireUuid } from '../utils/ids.js'
import { serializeCart } from '../utils/apiSerializers.js'

async function populatedCart(userId) {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          product: {
            include: {
              seller: { select: { id: true, name: true, city: true } },
            },
          },
        },
      },
    },
  })
  return serializeCart(cart)
}

export async function getCart(request, response) {
  response.json({ cart: await populatedCart(request.user.id) })
}

export async function addCartItem(request, response) {
  const { productId, quantity } = request.body
  await prisma.$transaction(async (transaction) => {
    const product = await transaction.product.findUnique({ where: { id: productId } })
    if (!product) throw new AppError(404, 'Produit introuvable.')
    if (product.sellerId === request.user.id) {
      throw new AppError(400, 'Vous ne pouvez pas commander votre propre annonce.')
    }

    const cart = await transaction.cart.upsert({
      where: { userId: request.user.id },
      create: { userId: request.user.id },
      update: {},
    })
    const uniqueItem = {
      cartId_productId: { cartId: cart.id, productId },
    }
    const existingItem = await transaction.cartItem.findUnique({ where: uniqueItem })
    const nextQuantity = (existingItem?.quantity ?? 0) + quantity
    if (nextQuantity > product.stock) {
      throw new AppError(409, `Stock insuffisant : il reste ${product.stock} pièce(s).`)
    }

    await transaction.cartItem.upsert({
      where: uniqueItem,
      create: { cartId: cart.id, productId, quantity },
      update: { quantity: nextQuantity },
    })
  })

  response.status(201).json({ cart: await populatedCart(request.user.id) })
}

export async function updateCartItem(request, response) {
  requireUuid(request.params.productId, 'Identifiant du produit')
  const result = await prisma.$transaction(async (transaction) => {
    const product = await transaction.product.findUnique({
      where: { id: request.params.productId },
    })
    if (!product) throw new AppError(404, 'Produit introuvable.')
    if (request.body.quantity > product.stock) {
      throw new AppError(409, `Stock insuffisant : il reste ${product.stock} pièce(s).`)
    }

    const cart = await transaction.cart.findUnique({ where: { userId: request.user.id } })
    if (!cart) throw new AppError(404, 'Panier introuvable.')
    const item = await transaction.cartItem.findUnique({
      where: {
        cartId_productId: { cartId: cart.id, productId: product.id },
      },
    })
    if (!item) throw new AppError(404, 'Article introuvable dans le panier.')

    await transaction.cartItem.update({
      where: { id: item.id },
      data: { quantity: request.body.quantity },
    })
    return cart
  })
  response.json({ cart: await populatedCart(result.userId) })
}

export async function removeCartItem(request, response) {
  requireUuid(request.params.productId, 'Identifiant du produit')
  const cart = await prisma.cart.findUnique({ where: { userId: request.user.id } })
  if (cart) {
    await prisma.cartItem.deleteMany({
      where: { cartId: cart.id, productId: request.params.productId },
    })
  }
  response.json({ cart: await populatedCart(request.user.id) })
}
