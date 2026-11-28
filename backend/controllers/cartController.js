import mongoose from 'mongoose'
import Cart from '../models/Cart.js'
import Product from '../models/Product.js'
import AppError from '../utils/AppError.js'

async function populatedCart(userId) {
  const cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    select: 'title price stock imageUrl seller',
    populate: { path: 'seller', select: 'name city' },
  })
  if (!cart) return { items: [] }
  return {
    id: cart._id,
    items: cart.items
      .filter((item) => item.product)
      .map((item) => ({ product: item.product, quantity: item.quantity })),
  }
}

export async function getCart(request, response) {
  response.json({ cart: await populatedCart(request.user._id) })
}

export async function addCartItem(request, response) {
  const { productId, quantity } = request.body
  const product = await Product.findById(productId)
  if (!product) throw new AppError(404, 'Produit introuvable.')
  if (product.seller.toString() === request.user._id.toString()) {
    throw new AppError(400, 'Vous ne pouvez pas commander votre propre annonce.')
  }

  let cart = await Cart.findOne({ user: request.user._id })
  if (!cart) cart = await Cart.create({ user: request.user._id, items: [] })

  const existingItem = cart.items.find((item) => item.product.toString() === productId)
  const nextQuantity = (existingItem?.quantity ?? 0) + quantity
  if (nextQuantity > product.stock) {
    throw new AppError(409, `Stock insuffisant : il reste ${product.stock} pièce(s).`)
  }

  if (existingItem) existingItem.quantity = nextQuantity
  else cart.items.push({ product: productId, quantity })
  await cart.save()

  response.status(201).json({ cart: await populatedCart(request.user._id) })
}

export async function updateCartItem(request, response) {
  if (!mongoose.isValidObjectId(request.params.productId)) {
    throw new AppError(400, 'Identifiant du produit invalide.')
  }
  const product = await Product.findById(request.params.productId)
  if (!product) throw new AppError(404, 'Produit introuvable.')
  if (request.body.quantity > product.stock) {
    throw new AppError(409, `Stock insuffisant : il reste ${product.stock} pièce(s).`)
  }

  const cart = await Cart.findOne({ user: request.user._id })
  if (!cart) throw new AppError(404, 'Panier introuvable.')
  const item = cart.items.find((entry) => entry.product.toString() === request.params.productId)
  if (!item) throw new AppError(404, 'Article introuvable dans le panier.')

  item.quantity = request.body.quantity
  await cart.save()
  response.json({ cart: await populatedCart(request.user._id) })
}

export async function removeCartItem(request, response) {
  if (!mongoose.isValidObjectId(request.params.productId)) {
    throw new AppError(400, 'Identifiant du produit invalide.')
  }
  await Cart.updateOne(
    { user: request.user._id },
    { $pull: { items: { product: request.params.productId } } },
  )
  response.json({ cart: await populatedCart(request.user._id) })
}
