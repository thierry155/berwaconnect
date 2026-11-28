import { useCallback, useEffect, useState } from 'react'
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from '@mui/material'
import { apiRequest } from '../../services/api.js'

function NotificationsDialog({ open, onClose, onUnreadCount }) {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const loadNotifications = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await apiRequest('/notifications')
      setNotifications(result.notifications)
      onUnreadCount(result.unreadCount)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }, [onUnreadCount])

  useEffect(() => {
    if (open) {
      // oxlint-disable-next-line react/set-state-in-effect
      loadNotifications()
    }
  }, [loadNotifications, open])

  const markRead = async (notificationId) => {
    try {
      const { notification } = await apiRequest(`/notifications/${notificationId}/read`, {
        method: 'PATCH',
      })
      setNotifications((current) =>
        current.map((item) => item._id === notificationId ? notification : item),
      )
      onUnreadCount((count) => Math.max(0, count - 1))
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <Dialog fullWidth maxWidth="sm" onClose={onClose} open={open}>
      <DialogTitle>Notifications</DialogTitle>
      <DialogContent className="notifications-dialog-content">
        {error && <Alert severity="error">{error}</Alert>}
        {loading ? (
          <div className="dialog-loading"><CircularProgress size={28} /></div>
        ) : notifications.length ? notifications.map((notification) => (
          <article
            className={`notification-row ${notification.readAt ? '' : 'unread'}`}
            key={notification._id}
          >
            <div>
              <strong>{notification.title}</strong>
              <p>{notification.message}</p>
              <small>{new Date(notification.createdAt).toLocaleString('fr-FR')}</small>
            </div>
            {!notification.readAt && (
              <Button onClick={() => markRead(notification._id)} size="small">
                Marquer lu
              </Button>
            )}
          </article>
        )) : <p className="dialog-empty">Vous n’avez aucune notification.</p>}
      </DialogContent>
      <DialogActions><Button onClick={onClose}>Fermer</Button></DialogActions>
    </Dialog>
  )
}

export default NotificationsDialog
