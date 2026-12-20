import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  ArrowUp,
  Check,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { products } from '../data/products'
import { matchesSearch } from '../utils/catalog'
import { money } from '../utils/commerce'
import { CartItem, ProductPurchase, Stars } from './ShopComponents'
import Dialog from './Dialog'

export function CartDrawer() {
  const {
    cartOpen,
    setCartOpen,
    bag,
    bagCount,
    subtotal,
    discount,
    wrapping,
    freeShipProgress,
    toast,
  } = useStore()
  const remaining = Math.max(0, 250 - subtotal)
  return (
    <Dialog
      open={cartOpen}
      onClose={() => setCartOpen(false)}
      label="Shopping bag"
      className="cart-drawer"
      side="right"
    >
      <div className="dialog-heading">
        <div>
          <p className="eyebrow">YOUR SELECTION</p>
          <h2>
            Shopping bag <small>({bagCount})</small>
          </h2>
        </div>
        <button
          className="icon-button"
          aria-label="Close shopping bag"
          onClick={() => setCartOpen(false)}
        >
          <X size={22} />
        </button>
      </div>
      {toast && (
        <div className="drawer-notice" role="status">
          <Check size={15} />
          <span>{toast.message}</span>
          {toast.action && (
            <button
              className="underlined-button"
              onClick={toast.action.onClick}
            >
              {toast.action.label}
            </button>
          )}
        </div>
      )}
      {bag.length ? (
        <>
          <div className="ship-bar">
            <p>
              {remaining > 0 ? (
                <>
                  {money(remaining)} to complimentary standard delivery in this
                  demo.
                </>
              ) : (
                <>Complimentary standard delivery in this demo.</>
              )}
            </p>
            <div className="ship-track" aria-hidden="true">
              <i style={{ width: `${freeShipProgress * 100}%` }} />
            </div>
          </div>
          <div className="drawer-items">
            {bag.map((item) => (
              <CartItem key={item.lineId} item={item} drawer />
            ))}
          </div>
          <div className="drawer-footer">
            <div className="summary-line summary-total">
              <span>Estimated total</span>
              <span>{money(subtotal - discount + wrapping)}</span>
            </div>
            <p className="small-note">
              Sample delivery calculated at checkout. No payment collected.
            </p>
            <Link
              className="button button-dark full-width"
              to="/bag"
              onClick={() => setCartOpen(false)}
            >
              View shopping bag <ArrowRight size={16} />
            </Link>
            <Link
              className="drawer-continue"
              to="/shop"
              onClick={() => setCartOpen(false)}
            >
              Continue exploring
            </Link>
          </div>
        </>
      ) : (
        <div className="drawer-empty">
          <ShoppingBag size={36} strokeWidth={1} />
          <h3>Your next story starts here.</h3>
          <p>A little room for something beautiful.</p>
          <Link
            className="button button-dark"
            to="/shop"
            onClick={() => setCartOpen(false)}
          >
            Explore the collection <ArrowRight size={15} />
          </Link>
        </div>
      )}
    </Dialog>
  )
}

export function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useStore()
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  useEffect(() => {
    if (!searchOpen) setQuery('')
  }, [searchOpen])
  const results = query.trim()
    ? products.filter((product) => matchesSearch(product, query))
    : []
  const submit = (event) => {
    event.preventDefault()
    navigate(
      `/shop${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`
    )
    setSearchOpen(false)
  }
  return (
    <Dialog
      open={searchOpen}
      onClose={() => setSearchOpen(false)}
      label="Search jewelry"
      className="search-panel"
    >
      <div className="search-panel-head">
        <span className="drawer-logo">GEMORA</span>
        <button
          className="icon-button"
          aria-label="Close search"
          onClick={() => setSearchOpen(false)}
        >
          <X size={22} />
        </button>
      </div>
      <form className="search-form" onSubmit={submit}>
        <Search size={23} strokeWidth={1.2} />
        <label className="sr-only" htmlFor="global-search">
          Search the collection
        </label>
        <input
          id="global-search"
          data-autofocus
          placeholder="Find your next treasured piece"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button type="submit" aria-label="Search collection">
          <ArrowRight size={22} />
        </button>
      </form>
      {query.trim() ? (
        <div className="search-results">
          <p className="eyebrow" role="status">
            {results.length
              ? `${results.length} PIECES TO DISCOVER`
              : 'NO MATCHES JUST YET'}
          </p>
          {results.slice(0, 5).map((product) => (
            <Link
              key={product.id}
              to={`/product/${product.id}`}
              onClick={() => setSearchOpen(false)}
            >
              <img src={product.image} alt="" />
              <span>
                {product.name}
                <small>{product.category}</small>
              </span>
              <span>{money(product.price)}</span>
              <ArrowRight size={14} />
            </Link>
          ))}
          {results.length ? (
            <button className="text-link search-all" onClick={submit}>
              View all results <ArrowRight size={15} />
            </button>
          ) : (
            <p className="search-empty">
              Try a material, a piece name, or something simple like "pearl".
            </p>
          )}
        </div>
      ) : (
        <div className="search-discovery">
          <div>
            <p className="eyebrow">BEGIN WITH A FAVORITE</p>
            {[
              ['Diamond rings', '/shop?category=Diamond%20Rings'],
              ['Everyday hoops', '/shop?category=Hoops'],
              ['Pearl pieces', '/shop?stone=Pearl'],
              ['Gifts under $250', '/shop?max=250'],
            ].map(([label, to]) => (
              <Link key={label} to={to} onClick={() => setSearchOpen(false)}>
                {label}
                <ArrowRight size={15} />
              </Link>
            ))}
          </div>
          <Link
            to="/collections/golden-edit"
            onClick={() => setSearchOpen(false)}
            className="search-editorial"
          >
            <img src="/images/pendant.jpg" alt="A gold pendant on silk" />
            <span>
              Discover the Golden Edit <ArrowRight size={15} />
            </span>
          </Link>
        </div>
      )}
    </Dialog>
  )
}

export function QuickViewModal() {
  const { quickView, setQuickView } = useStore()
  const product = quickView?.product
  return (
    <Dialog
      open={!!product}
      onClose={() => setQuickView(null)}
      label={
        product
          ? `${quickView.lineId ? 'Edit' : 'Quick view'} ${product.name}`
          : 'Quick view'
      }
      className="quick-modal"
    >
      {product && (
        <>
          <button
            className="modal-close icon-button"
            aria-label="Close quick view"
            onClick={() => setQuickView(null)}
          >
            <X size={22} />
          </button>
          <div className="quick-gallery">
            <img src={product.image} alt={product.name} />
          </div>
          <div className="quick-content">
            <p className="eyebrow">
              {quickView.lineId ? 'REFINE YOUR SELECTION' : product.category}
            </p>
            <h2>{product.name}</h2>
            <p className="quick-material">{product.material}</p>
            <p>{product.description}</p>
            <ProductPurchase
              key={`${product.id}-${quickView.lineId || 'new'}`}
              product={product}
              compact
              initialOptions={quickView.options}
              initialQuantity={quickView.quantity}
              editLineId={quickView.lineId}
            />
            <Link
              className="text-link"
              to={`/product/${product.id}`}
              onClick={() => setQuickView(null)}
            >
              Explore the piece <ArrowRight size={15} />
            </Link>
          </div>
        </>
      )}
    </Dialog>
  )
}
export function ToastNotification() {
  const { toast, setToast, cartOpen, quickView, searchOpen, giftFinderOpen } =
    useStore()
  return (
    <AnimatePresence>
      {toast && !cartOpen && !quickView && !searchOpen && !giftFinderOpen && (
        <motion.div
          className="toast"
          role="status"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
        >
          <Check size={16} />
          <span>
            {toast.message}
            {toast.sub && <small>{toast.sub}</small>}
          </span>
          {toast.action && (
            <button className="toast-action" onClick={toast.action.onClick}>
              {toast.action.label}
            </button>
          )}
          <button
            className="icon-button"
            aria-label="Dismiss notification"
            onClick={() => setToast(null)}
          >
            <X size={15} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
export function BackToTop() {
  const [show, setShow] = useState(false)
  const reduce = useReducedMotion()
  useEffect(() => {
    const update = () => setShow(window.scrollY > 1400)
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  return show ? (
    <button
      className="back-top show"
      aria-label="Back to top"
      onClick={() =>
        window.scrollTo({ top: 0, behavior: reduce ? 'instant' : 'smooth' })
      }
    >
      <ArrowUp size={18} />
    </button>
  ) : null
}
