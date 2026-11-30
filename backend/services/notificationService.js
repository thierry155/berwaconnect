import prisma from '../db/prisma.js'
import { sendEmail } from './emailService.js'

export async function deliverNotificationEmail(notificationId) {
  const notification = await prisma.notification.findUnique({
    where: { id: notificationId },
    include: { user: { select: { email: true, emailOrderUpdates: true } } },
  })
  if (!notification) throw new Error('Notification à envoyer introuvable.')

  if (!notification.user.emailOrderUpdates) {
    await prisma.notification.update({
      where: { id: notification.id },
      data: { emailStatus: 'disabled' },
    })
    return 'disabled'
  }

  try {
    const delivery = await sendEmail({
      to: notification.user.email,
      subject: notification.title,
      text: notification.message,
    })
    notification.emailStatus = delivery.status
  } catch (error) {
    console.error('Échec de livraison d’un e-mail BerwaConnect.', {
      notificationId: notification.id,
      code: error.code,
      name: error.name,
    })
    notification.emailStatus = 'failed'
  }

  await prisma.notification.update({
    where: { id: notification.id },
    data: { emailStatus: notification.emailStatus },
  })
  return notification.emailStatus
}
