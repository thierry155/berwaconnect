import mongoose from 'mongoose'
import Cart from '../models/Cart.js'
import Comment from '../models/Comment.js'
import Product from '../models/Product.js'
import Reaction from '../models/Reaction.js'
import AppError from '../utils/AppError.js'

function ensureObjectId(value, label) {
  if (!mongoose.isValidObjectId(value)) {
    throw new AppError(400, `${label} invalide.`)
  }
}

export async function listProducts(_request, response) {
  const products = await Product.find()
    .sort({ createdAt: -1 })
    .limit(100)
    .populate('seller', 'name city profileImageUrl')
  const productIds = products.map((product) => product._id)
  const counts = await Reaction.aggregate([
    { $match: { product: { $in: productIds } } },
    { $group: { _id: { product: '$product', type: '$type' }, count: { $sum: 1 } } },
  ])
  const myReactions = _request.user
    ? await Reaction.find({ user: _request.user._id, product: { $in: productIds } }).lean()
    : []
  const countByKey = new Map(
    counts.map(({ _id, count }) => [`${_id.product}:${_id.type}`, count]),
  )
  const reactionByProduct = new Map(myReactions.map((reaction) => [reaction.product.toString(), reaction.type]))

  response.json({
    products: products.map((product) => ({
      ...product.toObject(),
      likeCount: countByKey.get(`${product._id}:like`) ?? 0,
      dislikeCount: countByKey.get(`${product._id}:dislike`) ?? 0,
      myReaction: reactionByProduct.get(product._id.toString()) ?? null,
    })),
  })
}

export async function createProduct(request, response) {
  const imageUrl = request.file
    ? `/uploads/${request.file.filename}`
    : request.body.imageUrl
  const product = await Product.create({
    ...request.body,
    imageUrl,
    seller: request.user._id,
  })
  await product.populate('seller', 'name city profileImageUrl')
  response.status(201).json({ product: { ...product.toObject(), likeCount: 0, dislikeCount: 0, myReaction: null } })
}

export async function updateProduct(request, response) {
  ensureObjectId(request.params.productId, 'Identifiant du produit')
  const product = await Product.findById(request.params.productId)
  if (!product) throw new AppError(404, 'Produit introuvable.')
  if (product.seller.toString() !== request.user._id.toString()) {
    throw new AppError(403, 'Vous ne pouvez modifier que vos propres annonces.')
  }

  if (request.file) request.body.imageUrl = `/uploads/${request.file.filename}`
  Object.assign(product, request.body)
  await product.save()
  await product.populate('seller', 'name city profileImageUrl')
  response.json({ product })
}

export async function deleteProduct(request, response) {
  ensureObjectId(request.params.productId, 'Identifiant du produit')
  const product = await Product.findById(request.params.productId)
  if (!product) throw new AppError(404, 'Produit introuvable.')
  if (product.seller.toString() !== request.user._id.toString()) {
    throw new AppError(403, 'Vous ne pouvez supprimer que vos propres annonces.')
  }

  await Promise.all([
    Comment.deleteMany({ product: product._id }),
    Reaction.deleteMany({ product: product._id }),
    Cart.updateMany({}, { $pull: { items: { product: product._id } } }),
  ])
  await product.deleteOne()
  response.status(204).end()
}

export async function setProductReaction(request, response) {
  ensureObjectId(request.params.productId, 'Identifiant du produit')
  const product = await Product.exists({ _id: request.params.productId })
  if (!product) throw new AppError(404, 'Produit introuvable.')

  const filter = { user: request.user._id, product: request.params.productId }
  if (request.body.type === null) {
    await Reaction.deleteOne(filter)
  } else {
    await Reaction.findOneAndUpdate(
      filter,
      { $set: { type: request.body.type } },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
    )
  }

  const [likeCount, dislikeCount] = await Promise.all([
    Reaction.countDocuments({ product: request.params.productId, type: 'like' }),
    Reaction.countDocuments({ product: request.params.productId, type: 'dislike' }),
  ])
  response.json({ myReaction: request.body.type, likeCount, dislikeCount })
}

export async function listComments(request, response) {
  ensureObjectId(request.params.productId, 'Identifiant du produit')
  const product = await Product.exists({ _id: request.params.productId })
  if (!product) throw new AppError(404, 'Produit introuvable.')

  const comments = await Comment.find({ product: request.params.productId })
    .sort({ createdAt: 1 })
    .limit(100)
    .populate('author', 'name')

  response.json({ comments })
}

export async function createComment(request, response) {
  ensureObjectId(request.params.productId, 'Identifiant du produit')
  const product = await Product.findById(request.params.productId)
  if (!product) throw new AppError(404, 'Produit introuvable.')

  const comment = await Comment.create({
    product: product._id,
    author: request.user._id,
    text: request.body.text,
  })
  await Product.updateOne({ _id: product._id }, { $inc: { commentCount: 1 } })
  await comment.populate('author', 'name')

  response.status(201).json({ comment })
}
