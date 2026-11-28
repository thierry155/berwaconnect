import mongoose from 'mongoose'
import Message from '../models/Message.js'
import AppError from '../utils/AppError.js'

export async function listConversations(request, response) {
  const userId = request.user._id
  const messages = await Message.find({
    $or: [{ sender: userId }, { recipient: userId }],
  })
    .sort({ createdAt: -1 })
    .populate('sender', 'name')
    .populate('recipient', 'name')
    .limit(200)

  const conversations = new Map()
  for (const message of messages) {
    const senderId = message.sender._id.toString()
    const recipientId = message.recipient._id.toString()
    const other = senderId === userId.toString() ? message.recipient : message.sender
    const key = other._id.toString()
    if (!conversations.has(key)) {
      conversations.set(key, { user: other, messages: [] })
    }
    conversations.get(key).messages.push(message)
  }

  response.json({ conversations: Array.from(conversations.values()).map((item) => ({
    user: item.user,
    lastMessage: item.messages[0],
  })) })
}

export async function getMessages(request, response) {
  if (!mongoose.isValidObjectId(request.params.userId)) {
    throw new AppError(400, 'Utilisateur invalide.')
  }
  const userId = request.params.userId
  const messages = await Message.find({
    $or: [
      { sender: request.user._id, recipient: userId },
      { sender: userId, recipient: request.user._id },
    ],
  }).sort({ createdAt: 1 }).populate('sender', 'name').populate('recipient', 'name')
  await Message.updateMany(
    { sender: userId, recipient: request.user._id, readAt: null },
    { $set: { readAt: new Date() } },
  )
  response.json({ messages })
}

export async function sendMessage(request, response) {
  const { recipientId, text } = request.body
  if (!mongoose.isValidObjectId(recipientId)) throw new AppError(400, 'Destinataire invalide.')
  if (recipientId === request.user._id.toString()) throw new AppError(400, 'Vous ne pouvez pas vous envoyer un message.')
  const message = await Message.create({ sender: request.user._id, recipient: recipientId, text })
  await message.populate('sender', 'name')
  await message.populate('recipient', 'name')
  response.status(201).json({ message })
}
