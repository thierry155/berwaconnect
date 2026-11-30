import { useRef, useState } from 'react'
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField,
} from '@mui/material'
import { AddPhotoAlternate, Close } from '@mui/icons-material'

const categories = ['Vêtements', 'Chaussures', 'Chapeaux', 'Montres', 'Accessoires']

function ProductFormDialog({
  initialDescription = '',
  initialCategory = 'Vêtements',
  initialProduct = null,
  onClose,
  onSubmit,
}) {
  const initialTitle = initialProduct?.title ||
    initialDescription.split(/[.!?\n]/)[0]?.trim().slice(0, 100) || ''
  const [title, setTitle] = useState(initialTitle)
  const [description, setDescription] = useState(initialProduct?.description || initialDescription)
  const [category, setCategory] = useState(initialProduct?.category || initialCategory)
  const [price, setPrice] = useState(String(initialProduct?.priceAmount ?? ''))
  const [stock, setStock] = useState(String(initialProduct?.stock ?? 1))
  const [phone, setPhone] = useState(initialProduct?.phone || '')
  const [contactEmail, setContactEmail] = useState(initialProduct?.contactEmail || '')
  const [workplace, setWorkplace] = useState(initialProduct?.workplace || '')
  const [photo, setPhoto] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(initialProduct?.imageUrl || '')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const photoInputRef = useRef(null)

  const choosePhoto = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setPhoto(file)
    setPhotoPreview(URL.createObjectURL(file))
    event.target.value = ''
  }

  const removePhoto = () => {
    setPhoto(null)
    setPhotoPreview('')
  }

  const submit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await onSubmit({
        title,
        description,
        category,
        price: Number(price),
        stock: Number(stock),
        phone,
        contactEmail,
        workplace,
        photo,
      })
      onClose()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }

  }

  return (
    <Dialog fullWidth maxWidth="sm" onClose={onClose} open>
      <form onSubmit={submit}>
        <DialogTitle>{initialProduct ? 'Modifier l’annonce' : 'Publier une annonce'}</DialogTitle>
        <DialogContent className="product-form-content">
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            autoFocus
            fullWidth
            label="Nom du produit"
            onChange={(event) => setTitle(event.target.value)}
            required
            value={title}
          />
          <TextField
            fullWidth
            label="Description"
            multiline
            onChange={(event) => setDescription(event.target.value)}
            required
            rows={3}
            value={description}
          />
          <div className="product-form-row">
            <TextField
              fullWidth
              label="Catégorie"
              onChange={(event) => setCategory(event.target.value)}
              select
              value={category}
            >
              {categories.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
            </TextField>
            <TextField
              fullWidth
              slotProps={{ htmlInput: { min: 0, step: 1 } }}
              label="Prix (FBu)"
              onChange={(event) => setPrice(event.target.value)}
              required
              type="number"
              value={price}
            />
            <TextField
              fullWidth
              slotProps={{ htmlInput: { min: 0, step: 1 } }}
              label="Stock"
              onChange={(event) => setStock(event.target.value)}
              required
              type="number"
              value={stock}
            />
          </div>
          <TextField
            fullWidth
            label="Numéro de téléphone"
            onChange={(event) => setPhone(event.target.value)}
            placeholder="+257 ..."
            required
            value={phone}
          />
          <div className="product-form-row contact-row">
            <TextField
              fullWidth
              label="Adresse e-mail"
              onChange={(event) => setContactEmail(event.target.value)}
              required
              type="email"
              value={contactEmail}
            />
            <TextField
              fullWidth
              label="Lieu de travail"
              onChange={(event) => setWorkplace(event.target.value)}
              placeholder="Ville, entreprise ou marché"
              required
              value={workplace}
            />
          </div>
          <div className="product-photo-upload">
            <input
              accept="image/jpeg,image/png,image/webp"
              aria-label="Sélectionner une photo du produit"
              onChange={choosePhoto}
              ref={photoInputRef}
              type="file"
            />
            <button
              className="product-photo-button"
              onClick={() => photoInputRef.current?.click()}
              type="button"
            >
              <AddPhotoAlternate /> {photoPreview ? 'Changer la photo' : 'Ajouter une photo depuis l’appareil'}
            </button>
            {photoPreview && (
              <div className="photo-preview">
                <img alt="Aperçu du produit" src={photoPreview} />
                <button aria-label="Retirer la photo" onClick={removePhoto} type="button">
                  <Close fontSize="small" />
                </button>
              </div>
            )}
          </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Annuler</Button>
          <Button disabled={submitting} type="submit" variant="contained">
            {submitting ? 'Enregistrement…' : initialProduct ? 'Enregistrer les modifications' : 'Publier l’annonce'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default ProductFormDialog
