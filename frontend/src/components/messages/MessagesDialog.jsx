import { useCallback, useEffect, useState } from 'react'
import {
  Alert,
  Avatar,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from '@mui/material'
import { Send } from '@mui/icons-material'
import { apiRequest } from '../../services/api.js'

function MessagesDialog({ open, onClose, recipientId = null }) {
  const [conversations, setConversations] = useState([])
  const [activeUserId, setActiveUserId] = useState(recipientId)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const loadConversation = useCallback(async (userId) => {
    if (!userId) return
    setLoading(true)
    setError('')
    try {
      const result = await apiRequest(`/messages/${userId}`)
      setMessages(result.messages)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    apiRequest('/messages/conversations')
      .then((result) => setConversations(result.conversations))
      .catch((requestError) => setError(requestError.message))
    // Loading the selected thread is a direct consequence of opening the dialog.
    // oxlint-disable-next-line react/set-state-in-effect
    if (recipientId) loadConversation(recipientId)
  }, [loadConversation, open, recipientId])

  const chooseConversation = (userId) => {
    setActiveUserId(userId)
    loadConversation(userId)
  }

  const send = async (event) => {
    event.preventDefault()
    if (!text.trim() || !activeUserId) return
    try {
      const { message } = await apiRequest('/messages', {
        method: 'POST',
        body: { recipientId: activeUserId, text: text.trim() },
      })
      setMessages((current) => [...current, message])
      setText('')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <Dialog fullWidth maxWidth="md" onClose={onClose} open={open}>
      <DialogTitle>Messages</DialogTitle>
      <DialogContent className="messages-dialog-content">
        {error && <Alert severity="error">{error}</Alert>}
        <aside className="message-conversations">
          {conversations.length ? conversations.map(({ user, lastMessage }) => (
            <button
              className={activeUserId === user._id ? 'active' : ''}
              key={user._id}
              onClick={() => chooseConversation(user._id)}
              type="button"
            >
              <Avatar>{user.name?.slice(0, 1)}</Avatar>
              <span>
                <strong>{user.name}</strong>
                <small>{lastMessage.text}</small>
              </span>
            </button>
          )) : <p className="dialog-empty">Aucune conversation.</p>}
        </aside>
        <section className="message-thread">
          {loading ? (
            <div className="dialog-loading"><CircularProgress size={28} /></div>
          ) : activeUserId ? (
            <>
              <div className="message-list">
                {messages.map((message) => (
                  <div
                    className={`message-bubble ${message.sender._id === activeUserId ? 'incoming' : 'outgoing'}`}
                    key={message._id}
                  >
                    {message.text}
                  </div>
                ))}
              </div>
              <form className="message-compose" onSubmit={send}>
                <TextField
                  fullWidth
                  onChange={(event) => setText(event.target.value)}
                  placeholder="Écrire un message..."
                  size="small"
                  value={text}
                />
                <Button disabled={!text.trim()} type="submit" variant="contained">
                  <Send />
                </Button>
              </form>
            </>
          ) : <p className="dialog-empty">Sélectionnez une conversation.</p>}
        </section>
      </DialogContent>
      <DialogActions><Button onClick={onClose}>Fermer</Button></DialogActions>
    </Dialog>
  )
}

export default MessagesDialog
