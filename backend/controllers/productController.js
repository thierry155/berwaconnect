import prisma from '../db/prisma.js'
import AppError from '../utils/AppError.js'
import { isUuid, requireUuid } from '../utils/ids.js'
import { serializeComment, serializeProduct } from '../utils/apiSerializers.js'

const sellerSelect = { id: true, name: true, city: true, profileImageUrl: true }

export async function listProducts(request, response) {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: { seller: { select: sellerSelect } },
  })
  const productIds = products.map(({ id }) => id)
  const [reactionGroups, myReactions] = await Promise.all([
    productIds.length
      ? prisma.reaction.groupBy({
        by: ['productId', 'type'],
        where: { productId: { in: productIds } },
        _count: { _all: true },
      })
      : Promise.resolve([]),
    request.user && productIds.length
      ? prisma.reaction.findMany({
        where: { userId: request.user.id, productId: { in: productIds } },
        select: { productId: true, type: true },
      })
      : Promise.resolve([]),
  ])
  const countByKey = new Map(
    reactionGroups.map(({ productId, type, _count }) => [`${productId}:${type}`, _count._all]),
  )
  const reactionByProduct = new Map(myReactions.map(({ productId, type }) => [productId, type]))

  response.json({
    products: products.map((product) => serializeProduct({
      ...product,
      likeCount: countByKey.get(`${product.id}:like`) ?? 0,
      dislikeCount: countByKey.get(`${product.id}:dislike`) ?? 0,
      myReaction: reactionByProduct.get(product.id) ?? null,
    })),
  })
}

export async function createProduct(request, response) {
  const product = await prisma.product.create({
    data: {
      ...request.body,
      imageUrl: request.file ? `/uploads/${request.file.filename}` : request.body.imageUrl,
      sellerId: request.user.id,
    },
    include: { seller: { select: sellerSelect } },
  })
  response.status(201).json({
    product: serializeProduct({ ...product, likeCount: 0, dislikeCount: 0, myReaction: null }),
  })
}

export async function updateProduct(request, response) {
  requireUuid(request.params.productId, 'Identifiant du produit')
  const product = await prisma.product.findUnique({ where: { id: request.params.productId } })
  if (!product) throw new AppError(404, 'Produit introuvable.')
  if (product.sellerId !== request.user.id) {
    throw new AppError(403, 'Vous ne pouvez modifier que vos propres annonces.')
  }

  const updatedProduct = await prisma.product.update({
    where: { id: product.id },
    data: {
      ...request.body,
      ...(request.file ? { imageUrl: `/uploads/${request.file.filename}` } : {}),
    },
    include: { seller: { select: sellerSelect } },
  })
  response.json({ product: serializeProduct(updatedProduct) })
}

export async function deleteProduct(request, response) {
  requireUuid(request.params.productId, 'Identifiant du produit')
  const product = await prisma.product.findUnique({ where: { id: request.params.productId } })
  if (!product) throw new AppError(404, 'Produit introuvable.')
  if (product.sellerId !== request.user.id) {
    throw new AppError(403, 'Vous ne pouvez supprimer que vos propres annonces.')
  }

  await prisma.product.delete({ where: { id: product.id } })
  response.status(204).end()
}

export async function setProductReaction(request, response) {
  requireUuid(request.params.productId, 'Identifiant du produit')
  const product = await prisma.product.findUnique({
    where: { id: request.params.productId },
    select: { id: true },
  })
  if (!product) throw new AppError(404, 'Produit introuvable.')

  const where = { userId_productId: { userId: request.user.id, productId: product.id } }
  if (request.body.type === null) {
    await prisma.reaction.deleteMany({ where: { userId: request.user.id, productId: product.id } })
  } else {
    await prisma.reaction.upsert({
      where,
      create: {
        userId: request.user.id,
        productId: product.id,
        type: request.body.type,
      },
      update: { type: request.body.type },
    })
  }

  const [likeCount, dislikeCount] = await Promise.all([
    prisma.reaction.count({ where: { productId: product.id, type: 'like' } }),
    prisma.reaction.count({ where: { productId: product.id, type: 'dislike' } }),
  ])
  response.json({ myReaction: request.body.type, likeCount, dislikeCount })
}

export async function listComments(request, response) {
  requireUuid(request.params.productId, 'Identifiant du produit')
  const product = await prisma.product.findUnique({
    where: { id: request.params.productId },
    select: { id: true },
  })
  if (!product) throw new AppError(404, 'Produit introuvable.')

  const comments = await prisma.comment.findMany({
    where: { productId: product.id },
    orderBy: { createdAt: 'asc' },
    take: 100,
    include: { author: { select: { id: true, name: true } } },
  })
  response.json({ comments: comments.map(serializeComment) })
}

export async function createComment(request, response) {
  requireUuid(request.params.productId, 'Identifiant du produit')
  const comment = await prisma.$transaction(async (transaction) => {
    const product = await transaction.product.findUnique({
      where: { id: request.params.productId },
      select: { id: true },
    })
    if (!product) throw new AppError(404, 'Produit introuvable.')

    const createdComment = await transaction.comment.create({
      data: {
        productId: product.id,
        authorId: request.user.id,
        text: request.body.text,
      },
      include: { author: { select: { id: true, name: true } } },
    })
    await transaction.product.update({
      where: { id: product.id },
      data: { commentCount: { increment: 1 } },
    })
    return createdComment
  })
  response.status(201).json({ comment: serializeComment(comment) })
}
