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
import { paymentMethodLabel } from '../../constants/paymentMethods.js'

function formatPrice(value) {
  return `${new Intl.NumberFormat('fr-FR').format(value)} FBu`
}

function OrderList({ orders, sellerView, onConfirm, confirmingId }) {
  if (!orders.length) return <p className="dialog-empty">Aucune commande pour le moment.</p>
  return orders.map((order) => (
    <article className="order-list-card" key={order._id}>
      <div className="order-list-heading">
        <strong>{sellerView ? `Commande de ${order.buyer?.name || 'client'}` : `Chez ${order.seller?.name || 'vendeur'}`}</strong>
        <span>{formatPrice(order.total)}</span>
      </div>
      <p>{order.items.map((item) => `${item.title} × ${item.quantity}`).join(' · ')}</p>
      <small>
        {paymentMethodLabel(order.payment?.method)} · {order.payment?.status === 'confirmed' ? 'Payé' : 'En attente de confirmation'}
      </small>
      {sellerView && order.payment?.transactionReference && (
        <small>Référence : {order.payment.transactionReference} · {order.payment.phone}</small>
      )}
      <small>Livraison : {order.shippingAddress}</small>
      {sellerView && order.payment?.status === 'pending' && (
        <Button
          disabled={confirmingId === order._id}
          onClick={() => onConfirm(order._id)}
          size="small"
          variant="contained"
        >
          {confirmingId === order._id ? 'Confirmation…' : 'Confirmer le paiement'}
        </Button>
      )}
    </article>
  ))
}

function OrdersDialog({ open, user, onClose, onNotify }) {
  const [orders, setOrders] = useState([])
  const [sellerOrders, setSellerOrders] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [confirmingId, setConfirmingId] = useState('')

  const loadOrders = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await apiRequest('/orders')
      setOrders(result.orders)
      setSellerOrders(result.sellerOrders)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (open) {
      // oxlint-disable-next-line react/set-state-in-effect
      loadOrders()
    }
  }, [loadOrders, open])

  const confirmPayment = async (orderId) => {
    setConfirmingId(orderId)
    try {
      const result = await apiRequest(`/orders/${orderId}/confirm-payment`, { method: 'POST' })
      await loadOrders()
      onNotify(
        result.emailStatus === 'sent'
          ? 'Paiement confirmé; un e-mail a été envoyé à l’acheteur.'
          : result.emailStatus === 'failed'
            ? 'Paiement confirmé, mais l’e-mail de notification a échoué.'
            : result.emailStatus === 'disabled'
              ? 'Paiement confirmé; les e-mails sont désactivés dans le profil acheteur.'
              : 'Paiement confirmé. Configurez SMTP pour activer les e-mails.',
        result.emailStatus === 'failed' ? 'warning' : 'success',
      )
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setConfirmingId('')
    }
  }

  return (
    <Dialog fullWidth maxWidth="md" onClose={onClose} open={open}>
      <DialogTitle>Commandes et paiements</DialogTitle>
      <DialogContent className="orders-dialog-content">
        {error && <Alert severity="error">{error}</Alert>}
        {loading ? (
          <div className="dialog-loading"><CircularProgress size={28} /></div>
        ) : (
          <>
            <section>
              <h3>Mes achats</h3>
              <OrderList orders={orders} sellerView={false} />
            </section>
            {(user.role === 'seller' || user.role === 'admin') && (
              <section>
                <h3>Commandes reçues</h3>
                <OrderList
                  confirmingId={confirmingId}
                  onConfirm={confirmPayment}
                  orders={sellerOrders}
                  sellerView
                />
              </section>
            )}
          </>
        )}
      </DialogContent>
      <DialogActions><Button onClick={onClose}>Fermer</Button></DialogActions>
    </Dialog>
  )
}

export default OrdersDialog
