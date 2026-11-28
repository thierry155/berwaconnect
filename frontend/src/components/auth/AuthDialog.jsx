import { useEffect, useState } from 'react'
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Avatar,
} from '@mui/material'

function AuthDialog({ mode, onClose, onLogin, onRegister, onModeChange }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('buyer')
  const [profilePhoto, setProfilePhoto] = useState(null)
  const [photoPreview, setPhotoPreview] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const isRegister = mode === 'register'

  useEffect(() => {
    return () => {
      if (photoPreview.startsWith('blob:')) URL.revokeObjectURL(photoPreview)
    }
  }, [photoPreview])

  const selectProfilePhoto = (event) => {
    const file = event.target.files?.[0] || null
    setProfilePhoto(file)
    setPhotoPreview(file ? URL.createObjectURL(file) : '')
  }

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      if (isRegister) {
        await onRegister({ name, email, password, role, profilePhoto })
      } else {
        await onLogin({ email, password })
      }
      onClose()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog fullWidth maxWidth="xs" onClose={onClose} open={Boolean(mode)}>
      <form onSubmit={submit}>
        <DialogTitle>{isRegister ? 'Créer un compte' : 'Connexion à BerwaConnect'}</DialogTitle>
        <DialogContent className="auth-dialog-content">
          {error && <Alert severity="error">{error}</Alert>}
          {isRegister && (
            <>
              <label className="profile-photo-picker">
                <Avatar alt="Aperçu de la photo de profil" src={photoPreview || undefined}>
                  {name?.slice(0, 1) || '?'}
                </Avatar>
                <span>{profilePhoto ? profilePhoto.name : 'Ajouter une photo de profil (facultatif)'}</span>
                <input
                  accept="image/jpeg,image/png,image/webp"
                  aria-label="Choisir une photo de profil"
                  onChange={selectProfilePhoto}
                  type="file"
                />
              </label>
              <TextField
                autoComplete="name"
                autoFocus
                fullWidth
                label="Nom complet"
                margin="dense"
                onChange={(event) => setName(event.target.value)}
                required
                value={name}
              />
              <FormControl fullWidth margin="dense">
                <InputLabel id="account-role-label">Type de compte</InputLabel>
                <Select
                  label="Type de compte"
                  labelId="account-role-label"
                  onChange={(event) => setRole(event.target.value)}
                  value={role}
                >
                  <MenuItem value="buyer">Acheteur</MenuItem>
                  <MenuItem value="seller">Vendeur</MenuItem>
                </Select>
              </FormControl>
            </>
          )}
          <TextField
            autoComplete="email"
            autoFocus={!isRegister}
            fullWidth
            label="Adresse e-mail"
            margin="dense"
            onChange={(event) => setEmail(event.target.value)}
            required
            type="email"
            value={email}
          />
          <TextField
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            fullWidth
            label="Mot de passe"
            margin="dense"
            onChange={(event) => setPassword(event.target.value)}
            required
            type="password"
            value={password}
          />
          {isRegister && <p className="auth-hint">8 caractères minimum.</p>}
        </DialogContent>
        <DialogActions className="auth-dialog-actions">
          <Button
            onClick={() => onModeChange(isRegister ? 'login' : 'register')}
            type="button"
          >
            {isRegister ? 'J’ai déjà un compte' : 'Créer un compte'}
          </Button>
          <Button disabled={submitting} type="submit" variant="contained">
            {submitting ? 'Patientez…' : isRegister ? 'S’inscrire' : 'Se connecter'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default AuthDialog
