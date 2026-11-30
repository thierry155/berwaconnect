import prisma from '../db/prisma.js'
import AppError from '../utils/AppError.js'
import { requireUuid } from '../utils/ids.js'
import { serializeNotification } from '../utils/apiSerializers.js'

export async function listNotifications(request, response) {
  const [notifications, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { userId: request.user.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    }),
    prisma.notification.count({
      where: { userId: request.user.id, readAt: null },
    }),
  ])
  response.json({ notifications: notifications.map(serializeNotification), unreadCount })
}

export async function markNotificationRead(request, response) {
  requireUuid(request.params.notificationId, 'Identifiant de notification')
  const result = await prisma.notification.updateMany({
    where: { id: request.params.notificationId, userId: request.user.id },
    data: { readAt: new Date() },
  })
  if (!result.count) throw new AppError(404, 'Notification introuvable.')

  const notification = await prisma.notification.findUnique({
    where: { id: request.params.notificationId },
  })
  response.json({ notification: serializeNotification(notification) })
}
