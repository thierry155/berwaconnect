import { useEffect, useState } from 'react'
import { Avatar, Button, CircularProgress, TextField } from '@mui/material'
import { apiRequest, ApiError } from '../../services/api.js'

function CommentPanel({ productId, user, onRequireAuth, onNotify, onCountChange }) {
  const [comments, setComments] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiRequest(`/products/${productId}/comments`)
      .then(({ comments: result }) => {
        if (active) setComments(result)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [productId])

  const submit = async (event) => {
    event.preventDefault()
    if (!user) {
      onRequireAuth('login')
      return
    }
    if (!text.trim()) return

    setSending(true)
    setError('')
    try {
      const { comment } = await apiRequest(`/products/${productId}/comments`, {
        method: 'POST',
        body: { text },
      })
      const nextComments = [...comments, comment]
      setComments(nextComments)
      setText('')
      onCountChange(nextComments.length)
      onNotify('Commentaire ajouté.', 'success')
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) {
        onRequireAuth('login')
      } else {
        setError(requestError.message)
      }
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="comments-panel" aria-label="Commentaires">
      {loading ? (
        <div className="comments-loading"><CircularProgress size={22} /></div>
      ) : (
        <div className="comment-list">
          {comments.map((comment) => (
            <article className="comment-item" key={comment._id}>
              <Avatar className="comment-avatar">{comment.author?.name?.slice(0, 1) || '?'}</Avatar>
              <div className="comment-body">
                <strong>{comment.author?.name || 'Utilisateur'}</strong>
                <p>{comment.text}</p>
                <time dateTime={comment.createdAt}>
                  {new Date(comment.createdAt).toLocaleString('fr-FR', {
                    dateStyle: 'short',
                    timeStyle: 'short',
                  })}
                </time>
              </div>
            </article>
          ))}
          {!comments.length && <p className="no-comments">Soyez le premier à commenter.</p>}
        </div>
      )}
      {error && <p className="comment-error" role="alert">{error}</p>}
      {user ? (
        <form className="comment-form" onSubmit={submit}>
          <TextField
            fullWidth
            slotProps={{ htmlInput: { maxLength: 1000 } }}
            onChange={(event) => setText(event.target.value)}
            placeholder="Écrire un commentaire..."
            size="small"
            value={text}
          />
          <Button disabled={sending || !text.trim()} type="submit" variant="contained">
            {sending ? 'Envoi…' : 'Envoyer'}
          </Button>
        </form>
      ) : (
        <Button className="comment-login" onClick={() => onRequireAuth('login')}>
          Connectez-vous pour commenter
        </Button>
      )}
    </section>
  )
}

export default CommentPanel
