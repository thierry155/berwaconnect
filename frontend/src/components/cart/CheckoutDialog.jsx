import { useState } from 'react'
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
import { paymentMethods } from '../../constants/paymentMethods.js'
import { apiRequest } from '../../services/api.js'

function CheckoutDialog({ seller, items, onClose, onComplete }) {
  const [shippingAddress, setShippingAddress] = useState('')
  const [method, setMethod] = useState('lumicash')
  const [phone, setPhone] = useState('')
  const [transactionReference, setTransactionReference] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const mobilePayment = method !== 'cash_on_delivery'

  const submit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      const result = await apiRequest('/orders', {
        method: 'POST',
        body: {
          sellerId: seller.id,
          shippingAddress,
          method,
          phone: mobilePayment ? phone : '',
          transactionReference: mobilePayment ? transactionReference : '',
        },
      })
      await onComplete(result)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog fullWidth maxWidth="sm" onClose={onClose} open>
      <form onSubmit={submit}>
        <DialogTitle>Commander chez {seller.name}</DialogTitle>
        <DialogContent className="checkout-content">
          <p>
            {items.length} article(s) ·{' '}
            {new Intl.NumberFormat('fr-FR').format(
              items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
            )} FBu
          </p>
          <Alert severity="info">
            Le vendeur confirmera le paiement après vérification. Pour le mobile money,
            saisissez la référence de la transaction déjà effectuée.
          </Alert>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            fullWidth
            label="Adresse de livraison"
            margin="dense"
            onChange={(event) => setShippingAddress(event.target.value)}
            required
            value={shippingAddress}
          />
          <TextField
            fullWidth
            label="Moyen de paiement"
            margin="dense"
            onChange={(event) => setMethod(event.target.value)}
            select
            value={method}
          >
            {paymentMethods.map((paymentMethod) => (
              <MenuItem key={paymentMethod.value} value={paymentMethod.value}>
                {paymentMethod.label}
              </MenuItem>
            ))}
          </TextField>
          {mobilePayment && (
            <>
              <TextField
                fullWidth
                label="Numéro de téléphone utilisé"
                margin="dense"
                onChange={(event) => setPhone(event.target.value)}
                required
                value={phone}
              />
              <TextField
                fullWidth
                label="Référence de la transaction"
                margin="dense"
                onChange={(event) => setTransactionReference(event.target.value)}
                required
                value={transactionReference}
              />
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Annuler</Button>
          <Button disabled={submitting} type="submit" variant="contained">
            {submitting ? 'Envoi…' : 'Confirmer la commande'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default CheckoutDialog
