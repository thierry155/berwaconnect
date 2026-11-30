import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Alert,
  Avatar,
  Badge,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputBase,
  Menu,
  MenuItem,
  Snackbar,
} from '@mui/material'
import {
  ArrowForward,
  Checkroom,
  KeyboardArrowDown,
  Close,
  Favorite,
  FavoriteBorder,
  Home,
  LocalOffer,
  Logout,
  NotificationsNone,
  Search,
  Settings,
  ShoppingBag,
  ShoppingCart,
  SmsOutlined,
  TagFaces,
  ThumbDownAlt,
  ThumbDownOffAlt,
  Verified,
  Visibility,
  Watch,
  WorkOutlined,
  ChatBubbleOutlineOutlined,
  ExploreOutlined,
  ShareOutlined,
  PersonOutlined,
  MoreHoriz,
  DeleteOutlined,
  EditOutlined,
  Inventory2Outlined,
  CheckroomOutlined,
  CategoryOutlined,
  Publish,
  ContentCopy,
  DarkMode,
  LightMode,
  AutoAwesome,
  Language,
  Whatshot,
} from '@mui/icons-material'
import AuthDialog from '../components/auth/AuthDialog.jsx'
import CommentPanel from '../components/comment/CommentPanel.jsx'
import CartDialog from '../components/cart/CartDialog.jsx'
import Footer from '../components/layout/Footer.jsx'
import NotificationsDialog from '../components/notifications/NotificationsDialog.jsx'
import OrdersDialog from '../components/order/OrdersDialog.jsx'
import ProfileDialog from '../components/profile/ProfileDialog.jsx'
import MessagesDialog from '../components/messages/MessagesDialog.jsx'
import ProductFormDialog from '../components/product/ProductFormDialog.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { apiRequest } from '../services/api.js'
import '../App.css'

const fallbackProductImage =
  'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=85'

function formatProduct(product) {
  return {
    id: product._id,
    sellerId: product.seller?._id || product.sellerId,
    seller: product.seller?.name || 'Vendeur',
    sellerImage: product.seller?.profileImageUrl || '',
    location: product.seller?.city || 'Burundi',
    time: new Date(product.createdAt).toLocaleDateString('fr-FR'),
    title: product.title,
    category: product.category,
    detail: product.category,
    description: product.description,
    priceAmount: product.price,
    price: `${new Intl.NumberFormat('fr-FR').format(product.price)} FBu`,
    stock: product.stock,
    image: product.imageUrl || fallbackProductImage,
    phone: product.phone || '',
    contactEmail: product.contactEmail || '',
    workplace: product.workplace || '',
    likes: product.likeCount || 0,
    dislikes: product.dislikeCount || 0,
    comments: product.commentCount || 0,
    liked: product.myReaction === 'like',
    disliked: product.myReaction === 'dislike',
    imageUrl: product.imageUrl || '',
  }
}

const popularProducts = [
  {
    title: 'Nike Air Max',
    price: '95 000 FBu',
    likes: 128,
    image:
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=300&q=80',
  },
  {
    title: 'Montre Casio',
    price: '75 000 FBu',
    likes: 97,
    image:
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80',
  },
  {
    title: 'Casquette NY',
    price: '30 000 FBu',
    likes: 75,
    image:
      'https://images.unsplash.com/photo-1521369909029-2afed882baee?auto=format&fit=crop&w=300&q=80',
  },
]

const categoryTiles = [
  { title: 'Vêtements', icon: <CheckroomOutlined />, color: 'mint' },
  { title: 'Chaussures', icon: <WorkOutlined />, color: 'rose' },
  { title: 'Chapeaux', icon: <TagFaces />, color: 'peach' },
  { title: 'Montres', icon: <Watch />, color: 'blue' },
]

const navItems = [
  { label: 'Accueil', icon: <Home /> },
  { label: 'Explorer', icon: <ExploreOutlined /> },
  { label: 'Catégories', icon: <CategoryOutlined /> },
  { label: 'Produits populaires', icon: <Whatshot /> },
  { label: 'Publier', icon: <Publish /> },
  { label: 'Favoris', icon: <FavoriteBorder /> },
  { label: 'Panier', icon: <ShoppingCart />, badge: 'cart' },
  { label: 'Mes commandes', icon: <Inventory2Outlined /> },
  { label: 'Messages', icon: <SmsOutlined /> },
  { label: 'Notifications', icon: <NotificationsNone /> },
  { label: 'Profil', icon: <PersonOutlined /> },
  { label: 'Paramètres', icon: <Settings /> },
  { label: 'Déconnexion', icon: <Logout /> },
]

const translationLanguages = [
  { code: 'fr', label: 'Français' },
  { code: 'en', label: 'English' },
  { code: 'rn', label: 'Kirundi' },
]

function Logo() {
  return (
    <div className="brand">
      <Checkroom className="brand-mark" />
      <div className="brand-name">
        Berwa<span>Connect</span>
      </div>
      <div className="brand-tagline">Mode · Style · Opportunités</div>
    </div>
  )
}

function Sidebar({ active, cartCount, unreadCount, user, onNavigate, onLogout }) {
  return (
    <aside className="sidebar">
      <Logo />
      <nav className="side-nav" aria-label="Navigation principale">
        {navItems.map((item) => {
          const label = item.label === 'Déconnexion' && !user ? 'Connexion' : item.label
          const action = item.label === 'Déconnexion'
            ? user ? onLogout : () => onNavigate('Connexion')
            : () => onNavigate(label)
          return (
          <button
            className={`nav-item ${active === label ? 'active' : ''} ${item.label === 'Déconnexion' && user ? 'logout-item' : ''}`}
            key={item.label}
            onClick={action}
            type="button"
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{label}</span>
            {item.badge === 'cart' && cartCount > 0 && (
              <span className="nav-count">{cartCount}</span>
            )}
            {item.label === 'Notifications' && unreadCount > 0 && (
              <span className="nav-count">{unreadCount}</span>
            )}
            {item.label !== 'Notifications' && item.count && <span className="nav-count">{item.count}</span>}
          </button>
          )
        })}
      </nav>
      <div className="sidebar-promo">
        <div className="promo-art">
          <ShoppingBag />
          <span className="promo-leaf">✦</span>
        </div>
        <strong>BerwaConnect</strong>
        <span>Achetez. Vendez.<br />Connectez-vous.</span>
      </div>
    </aside>
  )
}

function LanguageSelector({ contentKey }) {
  const [anchorEl, setAnchorEl] = useState(null)
  const [selectedLanguage, setSelectedLanguage] = useState(() => {
    const savedLanguage = localStorage.getItem('berwaconnect-language')
    return translationLanguages.some(({ code }) => code === savedLanguage) ? savedLanguage : 'fr'
  })
  const [translateReady, setTranslateReady] = useState(false)

  useEffect(() => {
    let active = true
    const initializeGoogleTranslate = () => {
      if (!active || !window.google?.translate?.TranslateElement) return
      new window.google.translate.TranslateElement({
        pageLanguage: 'fr',
        includedLanguages: translationLanguages.map(({ code }) => code).join(','),
        autoDisplay: false,
      }, 'google_translate_element')
      setTranslateReady(true)
    }

    window.googleTranslateElementInit = initializeGoogleTranslate
    if (window.google?.translate?.TranslateElement) {
      initializeGoogleTranslate()
    } else if (!document.getElementById('google-translate-script')) {
      const script = document.createElement('script')
      script.id = 'google-translate-script'
      script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'
      script.async = true
      document.body.appendChild(script)
    }

    return () => {
      active = false
      if (window.googleTranslateElementInit === initializeGoogleTranslate) {
        delete window.googleTranslateElementInit
      }
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('berwaconnect-language', selectedLanguage)
    if (!translateReady) return
    const languageSelect = document.querySelector('.goog-te-combo')
    if (!languageSelect) return
    languageSelect.value = selectedLanguage
    languageSelect.dispatchEvent(new Event('change'))
  }, [contentKey, selectedLanguage, translateReady])

  return (
    <>
      <IconButton
        aria-label="Changer la langue"
        aria-haspopup="menu"
        className="language-toggle"
        onClick={(event) => setAnchorEl(event.currentTarget)}
        title="Changer la langue"
      >
        <Language />
      </IconButton>
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
        {translationLanguages.map(({ code, label }) => (
          <MenuItem
            key={code}
            selected={selectedLanguage === code}
            onClick={() => {
              setSelectedLanguage(code)
              setAnchorEl(null)
            }}
          >
            {label}
          </MenuItem>
        ))}
      </Menu>
      <div id="google_translate_element" className="google-translate-widget" aria-hidden="true" />
    </>
  )
}

function Topbar({
  search,
  setSearch,
  onNavigate,
  user,
  unreadCount,
  mode,
  onToggleMode,
  translationContentKey,
}) {
  return (
    <header className="topbar">
      <label className="search-box">
        <Search />
        <InputBase
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Rechercher un produit..."
          inputProps={{ 'aria-label': 'Rechercher un produit' }}
          fullWidth
        />
        {search && (
          <IconButton
            aria-label="Effacer la recherche"
            className="clear-search"
            onClick={() => setSearch('')}
            size="small"
          >
            <Close fontSize="small" />
          </IconButton>
        )}
      </label>
      <div className="topbar-user">
        <LanguageSelector contentKey={translationContentKey} />
        <IconButton
          aria-label={mode === 'light' ? 'Activer le mode sombre' : 'Activer le mode clair'}
          className="theme-toggle"
          onClick={onToggleMode}
          title={mode === 'light' ? 'Mode sombre' : 'Mode clair'}
        >
          {mode === 'light' ? <DarkMode /> : <LightMode />}
        </IconButton>
        <IconButton
          aria-label="Notifications"
          className="notification-button"
          onClick={() => onNavigate('Notifications')}
        >
          <Badge badgeContent={unreadCount} color="error">
            <NotificationsNone />
          </Badge>
        </IconButton>
        <button
          className="user-profile-button"
          onClick={() => onNavigate(user ? 'Profil' : 'Connexion')}
          type="button"
        >
          <Avatar className="user-avatar" alt={user?.name || 'Visiteur'} src={user?.profileImageUrl || undefined}>
            {user?.name?.slice(0, 1) || '?'}
          </Avatar>
          <span className="user-name">{user?.name || 'Connexion'}</span>
          <KeyboardArrowDown className="user-chevron" />
        </button>
      </div>
    </header>
  )
}

function ProductCard({
  product,
  user,
  commentsOpen,
  onRequireAuth,
  onCommentCountChange,
  onToggleComments,
  onReact,
  onOrder,
  onEdit,
  onDelete,
  onNotify,
  onMessage,
}) {
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const isOwner = user?.id === product.sellerId

  const confirmDelete = async () => {
    try {
      await onDelete(product.id)
      setDeleteOpen(false)
    } catch (requestError) {
      onNotify(requestError.message, 'error')
    }
  }

  const copyPhone = async () => {
    if (!navigator.clipboard?.writeText) {
      onNotify('La copie automatique n’est pas disponible dans ce navigateur.', 'warning')
      return
    }
    try {
      await navigator.clipboard.writeText(product.phone)
      onNotify('Numéro copié dans le presse-papiers.', 'success')
    } catch {
      onNotify('Impossible de copier le numéro. Vous pouvez le sélectionner manuellement.', 'error')
    }
  }

  return (
    <article className={`product-card card ${commentsOpen ? 'comments-open' : ''}`}>
      <div className="product-header">
        <Avatar
          className="seller-avatar"
          src={product.sellerImage || undefined}
          alt={product.seller}
        >
          {product.seller?.slice(0, 1) || '?'}
        </Avatar>
        <div className="seller-info">
          <strong>
            <span className="seller-name">{product.seller}</span>
            <Verified className="verified-icon" />
          </strong>
          <span>{product.location} · {product.time}</span>
        </div>
        <IconButton aria-label="Plus d'options" className="more-button">
          <MoreHoriz />
        </IconButton>
      </div>
      <div className="product-photo">
        <img src={product.image} alt={product.title} />
        <span className={`stock-badge ${product.stock === 0 ? 'empty' : ''}`}>
          <Inventory2Outlined /> {product.stock > 0 ? `En stock · ${product.stock}` : 'Épuisé'}
        </span>
        <span className="price-badge">{product.price}</span>
      </div>
      <div className="product-info">
        <div className="product-copy">
          <h2>{product.title}</h2>
          <span className="product-detail">{product.detail}</span>
        </div>
        <p className="product-description">{product.description}</p>
        <div className="product-contact">
          <div className="product-contact-row">
            <strong>Téléphone</strong>
            {product.phone ? (
              <button
                aria-label={`Copier le numéro ${product.phone}`}
                className="contact-value phone-copy"
                onClick={copyPhone}
                type="button"
              >
                <span>{product.phone}</span>
                <ContentCopy />
              </button>
            ) : <span className="contact-value">—</span>}
          </div>
          <div className="product-contact-row">
            <strong>E-mail</strong>
            {product.contactEmail
              ? <a className="contact-value email-link" href={`mailto:${product.contactEmail}`}>{product.contactEmail}</a>
              : <span className="contact-value">—</span>}
          </div>
          <div className="product-contact-row">
            <strong>Lieu de travail</strong>
            <span className="contact-value">{product.workplace || '—'}</span>
          </div>
        </div>
      </div>
      <div className="product-footer">
        <div className="product-actions">
          <button
            aria-label={product.liked ? 'Retirer le j’aime' : 'Aimer'}
            className={`reaction-button ${product.liked ? 'is-liked' : ''}`}
            onClick={() => onReact(product.id, 'liked')}
            type="button"
          >
            {product.liked ? <Favorite /> : <FavoriteBorder />}
            <span>{product.likes}</span>
          </button>
          <button
            aria-label={product.disliked ? 'Retirer le je n’aime pas' : 'Je n’aime pas'}
            className={`reaction-button ${product.disliked ? 'is-disliked' : ''}`}
            onClick={() => onReact(product.id, 'disliked')}
            type="button"
          >
            {product.disliked ? <ThumbDownAlt /> : <ThumbDownOffAlt />}
            <span>{product.dislikes}</span>
          </button>
          <button
            aria-label="Commenter"
            className="reaction-button"
            aria-expanded={commentsOpen}
            onClick={onToggleComments}
            type="button"
          >
            <ChatBubbleOutlineOutlined />
            <span>{product.comments}</span>
          </button>
          <IconButton
            aria-label="Partager le produit"
            className="share-action"
            onClick={() => onNotify('Lien de l’annonce prêt à être partagé.', 'success')}
          >
            <ShareOutlined />
          </IconButton>
          {!isOwner && (
            <IconButton
              aria-label="Contacter le vendeur"
              className="share-action"
              onClick={() => onMessage(product.sellerId)}
            >
              <SmsOutlined />
            </IconButton>
          )}
          <span className="action-divider" />
          {isOwner && (
            <IconButton
              aria-label="Modifier l’annonce"
              className="edit-action"
              onClick={() => setEditOpen(true)}
            >
              <EditOutlined />
            </IconButton>
          )}
          {isOwner && (
            <IconButton
              aria-label="Supprimer l’annonce"
              className="delete-action"
              onClick={() => setDeleteOpen(true)}
            >
              <DeleteOutlined />
            </IconButton>
          )}
        </div>
        {!isOwner && (
          <Button
            className="order-button"
            disabled={product.stock < 1}
            onClick={() => onOrder(product)}
            startIcon={<ShoppingBag />}
            variant="contained"
          >
            Ajouter au panier
          </Button>
        )}
        {isOwner && <span aria-hidden="true" className="order-button-spacer" />}
      </div>
      {commentsOpen && (
        <CommentPanel
          onCountChange={(count) => onCommentCountChange(product.id, count)}
          onNotify={onNotify}
          onRequireAuth={onRequireAuth}
          productId={product.id}
          user={user}
        />
      )}
      {editOpen && (
        <ProductFormDialog
          initialProduct={product}
          onClose={() => setEditOpen(false)}
          onSubmit={(input) => onEdit(product.id, input)}
        />
      )}
      <Dialog onClose={() => setDeleteOpen(false)} open={deleteOpen}>
        <DialogTitle>Supprimer cette annonce ?</DialogTitle>
        <DialogContent>Cette action est définitive et retirera aussi les commentaires et réactions.</DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteOpen(false)}>Annuler</Button>
          <Button color="error" onClick={confirmDelete} variant="contained">Supprimer</Button>
        </DialogActions>
      </Dialog>
    </article>
  )
}

function CategoryPanel({ onCategory }) {
  return (
    <section className="right-card category-card discovery-card">
      <div className="section-heading">
        <h2>Catégories</h2>
        <button className="view-all" onClick={() => onCategory('')} type="button">
          Tout voir <ArrowForward />
        </button>
      </div>
      <div className="category-grid discovery-category-grid">
        {categoryTiles.map((category) => (
          <button
            className={`category-tile ${category.color}`}
            key={category.title}
            onClick={() => onCategory(category.title)}
            type="button"
          >
            {category.icon}
            <span>{category.title}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

function PopularProductsPanel({ onProduct }) {
  return (
    <section className="right-card popular-card discovery-card">
      <h2 className="popular-heading"><span>🔥</span> Produits populaires</h2>
      <div className="popular-list">
        {popularProducts.map((product) => (
          <button
            className="popular-product"
            key={product.title}
            onClick={() => onProduct(product.title)}
            type="button"
          >
            <img src={product.image} alt="" />
            <span className="popular-info">
              <strong>{product.title}</strong>
              <b>{product.price}</b>
              <span><Favorite /> {product.likes}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}

function RightPanel({ onCategory }) {
  return (
    <aside className="right-panel">
      <section className="trend-banner">
        <div className="trend-copy">
          <span className="trend-label"><LocalOffer /> Mode tendance</span>
          <strong>à prix abordables</strong>
          <button onClick={() => onCategory('Vêtements')} type="button">
            Découvrir <ArrowForward />
          </button>
        </div>
        <img
          src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=400&q=85"
          alt=""
        />
      </section>
    </aside>
  )
}

function App({ mode, onToggleMode }) {
  const [products, setProducts] = useState([])
  const [productsLoading, setProductsLoading] = useState(true)
  const [productError, setProductError] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [activeNav, setActiveNav] = useState('Accueil')
  const [cartCount, setCartCount] = useState(0)
  const [unreadCount, setUnreadCount] = useState(0)
  const [commentsOpenId, setCommentsOpenId] = useState(null)
  const [authMode, setAuthMode] = useState(null)
  const [cartOpen, setCartOpen] = useState(false)
  const [ordersOpen, setOrdersOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [messagesOpen, setMessagesOpen] = useState(false)
  const [messageRecipientId, setMessageRecipientId] = useState(null)
  const [publishOpen, setPublishOpen] = useState(false)
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' })
  const { user, error: authError, login, register, logout, updateProfile } = useAuth()
  const isSeller = user?.role === 'seller' || user?.role === 'admin'

  const notify = useCallback((message, severity = 'success') => {
    setToast({ open: true, message, severity })
  }, [])

  const loadProducts = useCallback(async () => {
    try {
      const { products: result } = await apiRequest('/products')
      setProducts(result.map(formatProduct))
    } catch (requestError) {
      setProductError(requestError.message)
      notify(requestError.message, 'error')
    } finally {
      setProductsLoading(false)
    }
  }, [notify])

  // Loading persisted products after mount updates the feed from the API response.
  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    loadProducts()
  }, [loadProducts, user?.id])

  const updateCartCount = useCallback((count) => {
    setCartCount(count)
  }, [])

  const userId = user?.id
  useEffect(() => {
    if (!userId) return undefined
    let active = true
    apiRequest('/cart')
      .then(({ cart }) => {
        if (active) updateCartCount(cart.items.reduce((sum, item) => sum + item.quantity, 0))
      })
      .catch((requestError) => {
        if (active) notify(requestError.message, 'error')
      })
    return () => {
      active = false
    }
  }, [notify, updateCartCount, userId])

  useEffect(() => {
    if (!userId) return undefined
    let active = true
    apiRequest('/notifications')
      .then(({ unreadCount: count }) => {
        if (active) setUnreadCount(count)
      })
      .catch((requestError) => {
        if (active) notify(requestError.message, 'error')
      })
    return () => {
      active = false
    }
  }, [notify, userId])

  // Surface API errors from the initial session lookup without duplicating dialog errors.
  useEffect(() => {
    if (authError) {
      // oxlint-disable-next-line react/set-state-in-effect
      notify(authError.message, 'error')
    }
  }, [authError, notify])

  const visibleProducts = useMemo(() => {
    let result = products
    if (activeNav === 'Favoris') result = result.filter((product) => product.liked)
    if (category) {
      result = result.filter((product) =>
        product.category.toLowerCase().includes(category.toLowerCase()) ||
        product.title.toLowerCase().includes(category.toLowerCase()),
      )
    }
    const query = search.trim().toLowerCase()
    if (query) {
      result = result.filter((product) =>
        [product.title, product.description, product.category, product.seller]
          .some((value) => value.toLowerCase().includes(query)),
      )
    }
    return result
  }, [activeNav, category, products, search])

  const reactToProduct = async (id, reaction) => {
    if (!user) {
      setAuthMode('login')
      return
    }
    const product = products.find((item) => item.id === id)
    if (!product) return
    const type = product[reaction] ? null : reaction === 'liked' ? 'like' : 'dislike'
    try {
      const result = await apiRequest(`/products/${id}/reaction`, {
        method: 'PUT',
        body: { type },
      })
      setProducts((current) => current.map((item) => item.id === id
        ? {
          ...item,
          likes: result.likeCount,
          dislikes: result.dislikeCount,
          liked: result.myReaction === 'like',
          disliked: result.myReaction === 'dislike',
        }
        : item))
    } catch (requestError) {
      notify(requestError.message, 'error')
    }
  }

  const publishProduct = async (productInput) => {
    const { photo, ...fields } = productInput
    const form = new FormData()
    Object.entries(fields).forEach(([key, value]) => form.set(key, String(value ?? '')))
    if (photo) form.set('photo', photo)
    const { product } = await apiRequest('/products', {
      method: 'POST',
      body: form,
    })
    setProducts((current) => [formatProduct(product), ...current])
    setActiveNav('Accueil')
    setCategory('')
    notify('Produit publié dans BerwaConnect.', 'success')
  }

  const updateProduct = async (productId, productInput) => {
    const { photo, ...fields } = productInput
    const form = new FormData()
    Object.entries(fields).forEach(([key, value]) => form.set(key, String(value ?? '')))
    if (photo) form.set('photo', photo)
    const { product } = await apiRequest(`/products/${productId}`, {
      method: 'PATCH',
      body: form,
    })
    const updated = formatProduct(product)
    setProducts((current) => current.map((item) => item.id === productId
      ? { ...updated, likes: item.likes, dislikes: item.dislikes, liked: item.liked, disliked: item.disliked, comments: item.comments }
      : item))
    notify('Annonce modifiée avec succès.', 'success')
  }

  const deleteProduct = async (productId) => {
    await apiRequest(`/products/${productId}`, { method: 'DELETE' })
    setProducts((current) => current.filter((product) => product.id !== productId))
    notify('Annonce supprimée.', 'success')
  }

  const addToCart = async (product) => {
    if (!user) {
      setAuthMode('login')
      return
    }
    try {
      const { cart } = await apiRequest('/cart/items', {
        method: 'POST',
        body: { productId: product.id, quantity: 1 },
      })
      updateCartCount(cart.items.reduce((sum, item) => sum + item.quantity, 0))
      notify('Ajouté au panier.', 'success')
    } catch (requestError) {
      notify(requestError.message, 'error')
    }
  }

  const saveProfile = async (profile) => {
    await updateProfile(profile)
    notify('Profil mis à jour.', 'success')
  }

  const navigate = (label) => {
    if (label === 'Connexion') {
      setAuthMode('login')
      return
    }
    setActiveNav(label)
    setCategory('')
    if (label === 'Publier') {
      if (!user) {
        setAuthMode('login')
        return
      }
      if (!isSeller) {
        notify('La publication est réservée aux comptes vendeurs.', 'warning')
        setActiveNav('Accueil')
        return
      }
      setPublishOpen(true)
      setActiveNav('Accueil')
      return
    }
    if (['Panier', 'Mes commandes', 'Messages', 'Notifications', 'Profil', 'Paramètres'].includes(label) && !user) {
      setAuthMode('login')
      return
    }
    if (label === 'Panier') setCartOpen(true)
    else if (label === 'Mes commandes') setOrdersOpen(true)
    else if (label === 'Notifications') setNotificationsOpen(true)
    else if (label === 'Profil' || label === 'Paramètres') setProfileOpen(true)
    else if (label === 'Messages') setMessagesOpen(true)
  }

  const handleLogout = async () => {
    try {
      await logout()
      setActiveNav('Accueil')
      setCartCount(0)
      setUnreadCount(0)
      notify('Vous êtes déconnecté.', 'success')
    } catch (requestError) {
      notify(requestError.message, 'error')
    }
  }

  const handleCommentCountChange = (productId, count) => {
    setProducts((current) =>
      current.map((product) => product.id === productId ? { ...product, comments: count } : product),
    )
  }

  const selectCategory = (value) => {
    setCategory(value)
    setActiveNav('Explorer')
  }

  return (
    <div className="app-shell">
      <Sidebar
        active={activeNav}
        cartCount={cartCount}
        unreadCount={unreadCount}
        onLogout={handleLogout}
        onNavigate={navigate}
        user={user}
      />
      <main className="main-area">
        <Topbar
          search={search}
          setSearch={setSearch}
          onNavigate={navigate}
          unreadCount={unreadCount}
          user={user}
          mode={mode}
          onToggleMode={onToggleMode}
          translationContentKey={`${activeNav}:${category}:${search}:${products.length}`}
        />
        <div className="content-grid">
          <section className="feed-column">
            {activeNav === 'Catégories' ? (
              <CategoryPanel onCategory={selectCategory} />
            ) : activeNav === 'Produits populaires' ? (
              <PopularProductsPanel onProduct={selectCategory} />
            ) : (
              <>
            <section aria-labelledby="welcome-title" className="welcome-banner">
              <span aria-hidden="true" className="welcome-orb welcome-orb-one" />
              <span aria-hidden="true" className="welcome-orb welcome-orb-two" />
              <div className="welcome-copy">
                <span className="welcome-kicker"><AutoAwesome /> Votre marketplace de proximité</span>
                <p className="welcome-greeting">Bienvenue{user?.name ? `, ${user.name}` : ''} !</p>
                <h1 id="welcome-title">Découvrez, vendez et partagez localement.</h1>
                <p className="welcome-description">
                  BerwaConnect met en relation acheteurs et vendeurs au Burundi :
                  explorez les annonces, trouvez votre prochain coup de cœur ou publiez vos produits.
                </p>
                <div className="welcome-actions">
                  <Button onClick={() => navigate('Explorer')} variant="contained">
                    Explorer les annonces
                  </Button>
                  <Button onClick={() => navigate('Publier')} variant="text">
                    Publier un produit
                  </Button>
                </div>
              </div>
              <div aria-hidden="true" className="welcome-art">
                <span className="welcome-art-ring" />
                <ShoppingBag />
                <Favorite />
              </div>
            </section>
            {(search || category || activeNav === 'Favoris') && (
              <div className="feed-filter">
                <span>
                  {activeNav === 'Favoris' ? 'Vos favoris' : category || `Résultats pour « ${search} »`}
                </span>
                <button
                  onClick={() => {
                    setSearch('')
                    setCategory('')
                    setActiveNav('Accueil')
                  }}
                  type="button"
                >
                  Effacer les filtres <Close />
                </button>
              </div>
            )}
            {productsLoading ? (
              <div className="empty-state card"><CircularProgress size={30} /></div>
            ) : visibleProducts.length ? (
              <div className="product-feed">
                {visibleProducts.map((product) => (
                  <ProductCard
                    commentsOpen={commentsOpenId === product.id}
                    key={product.id}
                    onCommentCountChange={handleCommentCountChange}
                    onDelete={deleteProduct}
                    onEdit={updateProduct}
                    onNotify={notify}
                    onMessage={(sellerId) => {
                      if (!user) {
                        setAuthMode('login')
                        return
                      }
                      setMessageRecipientId(sellerId)
                      setMessagesOpen(true)
                    }}
                    onOrder={addToCart}
                    onRequireAuth={setAuthMode}
                    onReact={reactToProduct}
                    onToggleComments={() =>
                      setCommentsOpenId((current) => current === product.id ? null : product.id)
                    }
                    product={product}
                    user={user}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state card">
                {productError ? <Visibility /> : <Checkroom />}
                <h2>{productError ? 'Chargement impossible' : search || category ? 'Aucun produit trouvé' : 'Aucune annonce pour le moment'}</h2>
                <p>
                  {productError
                    ? 'Vérifiez la connexion à l’API puis réessayez.'
                    : search || category
                      ? 'Essayez un autre mot-clé ou explorez une autre catégorie.'
                        : isSeller
                          ? 'Votre première annonce apparaîtra ici après sa publication.'
                          : user
                            ? 'La publication est réservée aux comptes vendeurs.'
                            : 'Connectez-vous pour publier la première annonce.'}
                </p>
                {(!user || productError || search || category) && (
                    <Button
                      onClick={productError
                        ? () => {
                          setProductsLoading(true)
                          setProductError('')
                          loadProducts()
                        }
                        : search || category
                          ? () => {
                            setSearch('')
                            setCategory('')
                            setActiveNav('Accueil')
                          }
                          : () => setAuthMode('register')}
                      variant="contained"
                    >
                      {productError ? 'Réessayer' : search || category ? 'Voir toutes les annonces' : 'Créer un compte'}
                    </Button>
                )}
              </div>
            )}
              </>
            )}
          </section>
          <RightPanel onCategory={selectCategory} />
        </div>
        <Footer onCategory={selectCategory} onNavigate={navigate} user={user} />
      </main>
      {authMode && (
        <AuthDialog
          key={authMode}
          mode={authMode}
          onClose={() => setAuthMode(null)}
          onLogin={login}
          onModeChange={setAuthMode}
          onRegister={register}
        />
      )}
      {publishOpen && (
        <ProductFormDialog
          onClose={() => setPublishOpen(false)}
          onSubmit={publishProduct}
        />
      )}
      {user && (
        <>
          <CartDialog
            onChanged={updateCartCount}
            onClose={() => setCartOpen(false)}
            onNotify={notify}
            open={cartOpen}
          />
          <OrdersDialog
            onClose={() => setOrdersOpen(false)}
            onNotify={notify}
            open={ordersOpen}
            user={user}
          />
          <NotificationsDialog
            onClose={() => setNotificationsOpen(false)}
            onUnreadCount={setUnreadCount}
            open={notificationsOpen}
          />
          <ProfileDialog
            key={`${user.id}-${profileOpen}`}
            onClose={() => setProfileOpen(false)}
            onSave={saveProfile}
            open={profileOpen}
            user={user}
          />
          <MessagesDialog
            key={`${messagesOpen}-${messageRecipientId || ''}`}
            onClose={() => setMessagesOpen(false)}
            open={messagesOpen}
            recipientId={messageRecipientId}
            user={user}
          />
        </>
      )}
      <Snackbar
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        autoHideDuration={3500}
        onClose={() => setToast((current) => ({ ...current, open: false }))}
        open={toast.open}
      >
        <Alert
          onClose={() => setToast((current) => ({ ...current, open: false }))}
          severity={toast.severity}
          variant="filled"
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </div>
  )
}

export default App
