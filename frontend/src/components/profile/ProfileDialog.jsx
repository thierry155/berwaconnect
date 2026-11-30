import { useEffect, useState } from 'react'
import {
  Alert,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Avatar,
  TextField,
} from '@mui/material'

function ProfileDialog({ open, user, onClose, onSave }) {
  const [name, setName] = useState(user.name)
  const [city, setCity] = useState(user.city)
  const [emailOrderUpdates, setEmailOrderUpdates] = useState(user.emailOrderUpdates !== false)
  const [profilePhoto, setProfilePhoto] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(user.profileImageUrl || '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => () => {
    if (photoPreview.startsWith('blob:')) URL.revokeObjectURL(photoPreview)
  }, [photoPreview])

  const choosePhoto = (event) => {
    const file = event.target.files?.[0] || null
    setProfilePhoto(file)
    setPhotoPreview(file ? URL.createObjectURL(file) : user.profileImageUrl || '')
  }

  const submit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      await onSave({ name, city, emailOrderUpdates, profilePhoto })
      onClose()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog fullWidth maxWidth="xs" onClose={onClose} open={open}>
      <form onSubmit={submit}>
        <DialogTitle>Mon profil</DialogTitle>
        <DialogContent className="profile-dialog-content">
          {error && <Alert severity="error">{error}</Alert>}
          <label className="profile-dialog-avatar profile-photo-picker">
            <Avatar alt={user.name} src={photoPreview || undefined}>
              {user.name?.slice(0, 1)}
            </Avatar>
            <span>{profilePhoto ? profilePhoto.name : 'Ajouter ou modifier la photo de profil'}</span>
            <input
              accept="image/jpeg,image/png,image/webp"
              aria-label="Choisir une photo de profil"
              onChange={choosePhoto}
              type="file"
            />
          </label>
          <TextField disabled fullWidth label="Adresse e-mail" margin="dense" value={user.email} />
          <TextField
            disabled
            fullWidth
            label="Type de compte"
            margin="dense"
            value={user.role === 'admin' ? 'Administratrice / vendeuse' : user.role === 'seller' ? 'Vendeur' : 'Acheteur'}
          />
          <TextField
            fullWidth
            label="Nom"
            margin="dense"
            onChange={(event) => setName(event.target.value)}
            required
            value={name}
          />
          <TextField
            fullWidth
            label="Ville"
            margin="dense"
            onChange={(event) => setCity(event.target.value)}
            required
            value={city}
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={emailOrderUpdates}
                onChange={(event) => setEmailOrderUpdates(event.target.checked)}
              />
            }
            label="Recevoir les e-mails de commande et de paiement"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Annuler</Button>
          <Button disabled={saving} type="submit" variant="contained">
            {saving ? 'Enregistrement…' : 'Enregistrer'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default ProfileDialog
