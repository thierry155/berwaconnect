import Notification from '../models/Notification.js'
import { sendEmail } from './emailService.js'

export async function deliverNotificationEmail(notificationId) {
  const notification = await Notification.findById(notificationId)
    .populate('user', 'email emailOrderUpdates')
  if (!notification) throw new Error('Notification à envoyer introuvable.')

  if (!notification.user.emailOrderUpdates) {
    notification.emailStatus = 'disabled'
    await notification.save()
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
      notificationId: notification._id.toString(),
      code: error.code,
      name: error.name,
    })
    notification.emailStatus = 'failed'
  }

  await notification.save()
  return notification.emailStatus
}
