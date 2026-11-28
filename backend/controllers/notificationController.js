import mongoose from 'mongoose'
import Notification from '../models/Notification.js'
import AppError from '../utils/AppError.js'

export async function listNotifications(request, response) {
  const [notifications, unreadCount] = await Promise.all([
    Notification.find({ user: request.user._id }).sort({ createdAt: -1 }).limit(50).lean(),
    Notification.countDocuments({ user: request.user._id, readAt: null }),
  ])
  response.json({ notifications, unreadCount })
}

export async function markNotificationRead(request, response) {
  if (!mongoose.isValidObjectId(request.params.notificationId)) {
    throw new AppError(400, 'Identifiant de notification invalide.')
  }
  const notification = await Notification.findOneAndUpdate(
    { _id: request.params.notificationId, user: request.user._id },
    { $set: { readAt: new Date() } },
    { new: true },
  )
  if (!notification) throw new AppError(404, 'Notification introuvable.')
  response.json({ notification })
}
