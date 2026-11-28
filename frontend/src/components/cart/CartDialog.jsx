import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
} from '@mui/material'
import { Add, DeleteOutlined, Remove } from '@mui/icons-material'
import CheckoutDialog from './CheckoutDialog.jsx'
import { apiRequest } from '../../services/api.js'

function countItems(items) {
  return items.reduce((total, item) => total + item.quantity, 0)
}

function CartDialog({ open, onClose, onChanged, onNotify }) {
  const [cart, setCart] = useState({ items: [] })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [checkoutGroup, setCheckoutGroup] = useState(null)

  const loadCart = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { cart: result } = await apiRequest('/cart')
      setCart(result)
      onChanged(countItems(result.items))
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }, [onChanged])

  // Keep the dialog synchronized with the user's Atlas cart when opened.
  useEffect(() => {
    if (open) {
      // oxlint-disable-next-line react/set-state-in-effect
      loadCart()
    }
  }, [loadCart, open])

  const groups = useMemo(() => {
    const grouped = new Map()
    cart.items.forEach((item) => {
      const seller = item.product.seller
      const sellerId = seller?._id
      if (!sellerId) return
      if (!grouped.has(sellerId)) grouped.set(sellerId, { seller: { id: sellerId, name: seller.name }, items: [] })
      grouped.get(sellerId).items.push(item)
    })
    return [...grouped.values()]
  }, [cart.items])

  const changeQuantity = async (item, quantity) => {
    try {
      if (quantity < 1) {
        const { cart: result } = await apiRequest(`/cart/items/${item.product._id}`, { method: 'DELETE' })
        setCart(result)
        onChanged(countItems(result.items))
        return
      }
      const { cart: result } = await apiRequest(`/cart/items/${item.product._id}`, {
        method: 'PATCH',
        body: { quantity },
      })
      setCart(result)
      onChanged(countItems(result.items))
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const completeCheckout = async (result) => {
    setCheckoutGroup(null)
    await loadCart()
    const message = result.emailStatus === 'sent'
      ? 'Commande enregistrée; les e-mails de confirmation ont été envoyés.'
      : result.emailStatus === 'failed'
        ? 'Commande enregistrée, mais un e-mail n’a pas pu être envoyé.'
        : result.emailStatus === 'disabled'
          ? 'Commande enregistrée; les e-mails sont désactivés dans votre profil.'
          : 'Commande enregistrée. Configurez SMTP pour activer les e-mails.'
    onNotify(message, result.emailStatus === 'failed' ? 'warning' : 'success')
  }

  return (
    <>
      <Dialog fullWidth maxWidth="sm" onClose={onClose} open={open}>
        <DialogTitle>Votre panier</DialogTitle>
        <DialogContent className="cart-dialog-content">
          {error && <Alert severity="error">{error}</Alert>}
          {loading ? (
            <div className="dialog-loading"><CircularProgress size={28} /></div>
          ) : !cart.items.length ? (
            <p className="dialog-empty">Votre panier est vide.</p>
          ) : groups.map((group) => (
            <section className="cart-seller-group" key={group.seller.id}>
              <h3>{group.seller.name}</h3>
              {group.items.map((item) => (
                <article className="cart-line" key={item.product._id}>
                  <img src={item.product.imageUrl || ''} alt="" />
                  <div className="cart-line-info">
                    <strong>{item.product.title}</strong>
                    <span>{new Intl.NumberFormat('fr-FR').format(item.product.price)} FBu</span>
                    <small>Stock disponible : {item.product.stock}</small>
                  </div>
                  <div className="cart-line-quantity">
                    <IconButton
                      aria-label={`Diminuer ${item.product.title}`}
                      onClick={() => changeQuantity(item, item.quantity - 1)}
                      size="small"
                    >
                      <Remove />
                    </IconButton>
                    <span>{item.quantity}</span>
                    <IconButton
                      aria-label={`Augmenter ${item.product.title}`}
                      disabled={item.quantity >= item.product.stock}
                      onClick={() => changeQuantity(item, item.quantity + 1)}
                      size="small"
                    >
                      <Add />
                    </IconButton>
                    <IconButton
                      aria-label={`Retirer ${item.product.title}`}
                      onClick={() => changeQuantity(item, 0)}
                      size="small"
                    >
                      <DeleteOutlined />
                    </IconButton>
                  </div>
                </article>
              ))}
              <div className="cart-seller-summary">
                <strong>
                  Sous-total : {new Intl.NumberFormat('fr-FR').format(
                    group.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
                  )} FBu
                </strong>
                <Button onClick={() => setCheckoutGroup(group)} variant="contained">
                  Commander auprès de ce vendeur
                </Button>
              </div>
            </section>
          ))}
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Fermer</Button>
        </DialogActions>
      </Dialog>
      {checkoutGroup && (
        <CheckoutDialog
          items={checkoutGroup.items}
          onClose={() => setCheckoutGroup(null)}
          onComplete={completeCheckout}
          seller={checkoutGroup.seller}
        />
      )}
    </>
  )
}

export default CartDialog
