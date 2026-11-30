import prisma from '../db/prisma.js'
import AppError from '../utils/AppError.js'
import { isUuid, requireUuid } from '../utils/ids.js'
import { serializeMessage, serializePerson } from '../utils/apiSerializers.js'

const participantSelect = { id: true, name: true }
const messageInclude = {
  sender: { select: participantSelect },
  recipient: { select: participantSelect },
}

export async function listConversations(request, response) {
  const userId = request.user.id
  const messages = await prisma.message.findMany({
    where: { OR: [{ senderId: userId }, { recipientId: userId }] },
    orderBy: { createdAt: 'desc' },
    include: messageInclude,
    take: 200,
  })

  const conversations = new Map()
  for (const message of messages) {
    const other = message.senderId === userId ? message.recipient : message.sender
    if (!conversations.has(other.id)) {
      conversations.set(other.id, {
        user: serializePerson(other),
        lastMessage: serializeMessage(message),
      })
    }
  }

  response.json({ conversations: Array.from(conversations.values()) })
}

export async function getMessages(request, response) {
  requireUuid(request.params.userId, 'Utilisateur')
  const otherUserId = request.params.userId
  const messages = await prisma.message.findMany({
    where: {
      OR: [
        { senderId: request.user.id, recipientId: otherUserId },
        { senderId: otherUserId, recipientId: request.user.id },
      ],
    },
    orderBy: { createdAt: 'asc' },
    include: messageInclude,
  })
  await prisma.message.updateMany({
    where: { senderId: otherUserId, recipientId: request.user.id, readAt: null },
    data: { readAt: new Date() },
  })
  response.json({ messages: messages.map(serializeMessage) })
}

export async function sendMessage(request, response) {
  const { recipientId, text } = request.body
  if (!isUuid(recipientId)) throw new AppError(400, 'Destinataire invalide.')
  if (recipientId === request.user.id) throw new AppError(400, 'Vous ne pouvez pas vous envoyer un message.')
  const recipient = await prisma.user.findUnique({
    where: { id: recipientId },
    select: { id: true },
  })
  if (!recipient) throw new AppError(404, 'Destinataire introuvable.')
  const message = await prisma.message.create({
    data: { senderId: request.user.id, recipientId, text },
    include: messageInclude,
  })
  response.status(201).json({ message: serializeMessage(message) })
}
