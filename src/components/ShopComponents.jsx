import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  ArrowLeft,
  Check,
  Gift,
  Heart,
  Minus,
  Plus,
  Star,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { useLocalStorage } from '../hooks/useLocalStorage'
import {
  braceletSizes,
  metals,
  necklaceLengths,
  ringSizes,
} from '../data/variants'
import { productById } from '../data/products'
import {
  configuredPrice,
  defaultOptions,
  deliveryPrice,
  money,
  normalizeOptions,
  roundMoney,
} from '../utils/commerce'
import Dialog from './Dialog'
import SizeGuide from './SizeGuide'
import { CompareButton } from './CompareButton'

export function Eyebrow({ children, light = false }) {
  return <p className={`eyebrow ${light ? 'eyebrow-light' : ''}`}>{children}</p>
}
export function GoldRule() {
  return <span className="gold-rule" aria-hidden="true" />
}
export function TextLink({ to, children, light = false, className = '' }) {
  return (
    <Link
      to={to}
      className={`text-link ${light ? 'text-link-light' : ''} ${className}`}
    >
      {children}
      <ArrowRight size={15} strokeWidth={1.4} />
    </Link>
  )
}
export function SectionHeading({
  eyebrow,
  title,
  description,
  link,
  linkLabel,
  center = false,
}) {
  return (
    <div className={`section-heading ${center ? 'heading-centered' : ''}`}>
      <div>
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h2>{title}</h2>
        {description && <p className="section-description">{description}</p>}
      </div>
      {link && <TextLink to={link}>{linkLabel || 'View all'}</TextLink>}
    </div>
  )
}
export function Breadcrumb({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="breadcrumb">
      <Link to="/">Home</Link>
      {items.map((item, index) => (
        <span key={index}>
          <span className="crumb-slash" aria-hidden="true">
            /
          </span>
          {item.to ? (
            <Link to={item.to}>{item.label}</Link>
          ) : (
            <span aria-current="page">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  )
}
export function Stars({ value = 5, size = 12 }) {
  return (
    <span
      className="stars"
      role="img"
      aria-label={`${value} out of 5 stars, demonstration rating`}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          fill={i <= Math.round(value) ? 'currentColor' : 'none'}
          strokeWidth={1.2}
        />
      ))}
    </span>
  )
}

export function WishlistButton({ product, className = '' }) {
  const { wishlist, toggleWishlist, notify } = useStore()
  const active = wishlist.includes(product.id)
  return (
    <motion.button
      whileTap={{ scale: 0.9 }}
      type="button"
      className={`icon-button wishlist-button ${active ? 'is-active' : ''} ${className}`}
      aria-label={`${active ? 'Remove' : 'Add'} ${product.name} ${active ? 'from' : 'to'} wishlist`}
      aria-pressed={active}
      onClick={() => {
        toggleWishlist(product.id)
        notify(
          active ? 'Removed from your wishlist' : 'Saved to your wishlist',
          product.name
        )
      }}
    >
      <Heart
        size={19}
        strokeWidth={1.3}
        fill={active ? 'currentColor' : 'none'}
      />
    </motion.button>
  )
}
export function MetalColorSelector({
  value,
  onChange,
  colors = metals.map((metal) => metal.name),
  compact = false,
}) {
  return (
    <div
      className={`metal-selector ${compact ? 'metal-compact' : ''}`}
      role="group"
      aria-label="Metal color"
    >
      {metals
        .filter((metal) => colors.includes(metal.name))
        .map((metal) => (
          <button
            key={metal.name}
            type="button"
            className={`metal-swatch ${value === metal.name ? 'selected' : ''}`}
            aria-label={metal.name}
            aria-pressed={value === metal.name}
            title={metal.name}
            onClick={() => onChange(metal.name)}
          >
            <span style={{ background: metal.color }} />
          </button>
        ))}
    </div>
  )
}
function Choices({ label, values, value, onChange }) {
  return (
    <div className="choice-row" role="group" aria-label={label}>
      {values.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => onChange(item)}
          className={`choice ${item.length > 2 ? 'choice-wide' : ''} ${value === item ? 'selected' : ''}`}
          aria-pressed={value === item}
        >
          {item}
        </button>
      ))}
    </div>
  )
}
export function RingSizeSelector(props) {
  return <Choices label="Ring size" values={ringSizes} {...props} />
}
export function NecklaceLengthSelector(props) {
  return <Choices label="Chain length" values={necklaceLengths} {...props} />
}

export function ProductCard({ product, list = false, showCompare = false }) {
  const { openQuickView, addItem, comparison, setCompareMetal } = useStore()
  const [chosenMetal, setChosenMetal] = useState(product.colors[0])
  const compared = showCompare
    ? comparison.find((entry) => entry.id === product.id)
    : null
  const metal = compared?.metal || chosenMetal
  const setMetal = (value) => {
    setChosenMetal(value)
    if (compared) setCompareMetal(product.id, value)
  }
  const requiresChoice = product.group !== 'Earrings'
  const price = configuredPrice(product, { metal })
  return (
    <motion.article
      className={`product-card ${list ? 'product-card-list' : ''}`}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.45 }}
    >
      <div className="product-image-wrap">
        <Link
          to={`/product/${product.id}`}
          className="product-image-link"
          aria-label={`View ${product.name}`}
        >
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            decoding="async"
          />
        </Link>
        {product.badge && (
          <span className="product-badge">{product.badge}</span>
        )}
        <WishlistButton product={product} />
        <div className="product-actions">
          <button
            type="button"
            onClick={() => openQuickView(product, { metal })}
          >
            Quick view
          </button>
          <button
            type="button"
            disabled={!product.available}
            onClick={() =>
              requiresChoice
                ? openQuickView(product, { metal })
                : addItem(product, { metal })
            }
          >
            {!product.available
              ? 'Unavailable'
              : requiresChoice
                ? 'Choose options'
                : 'Add to bag'}
          </button>
        </div>
      </div>
      <div className="product-info">
        <div className="product-info-top">
          <div>
            <p className="product-category">{product.material}</p>
            <Link to={`/product/${product.id}`} className="product-name">
              {product.name}
            </Link>
          </div>
          <span className="product-price">{money(price)}</span>
        </div>
        <div className="product-bottom">
          <MetalColorSelector
            value={metal}
            onChange={setMetal}
            colors={product.colors}
            compact
          />
          {showCompare ? (
            <CompareButton product={product} metal={metal} />
          ) : (
            <span>{product.colors.length} finishes</span>
          )}
        </div>
      </div>
    </motion.article>
  )
}
export function ProductGrid({ items, list = false, showCompare = false }) {
  return (
    <div className={`product-grid ${list ? 'list-view' : ''}`}>
      {items.map((product) => (
        <ProductCard
          product={product}
          key={product.id}
          list={list}
          showCompare={showCompare}
        />
      ))}
    </div>
  )
}

export function ProductRail({ items, id }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const [edges, setEdges] = useState({ left: true, right: false })
  useEffect(() => {
    const node = ref.current
    const update = () =>
      setEdges({
        left: node.scrollLeft <= 2,
        right: node.scrollLeft + node.clientWidth >= node.scrollWidth - 2,
      })
    const observer = new ResizeObserver(update)
    observer.observe(node)
    node.addEventListener('scroll', update, { passive: true })
    update()
    return () => {
      observer.disconnect()
      node.removeEventListener('scroll', update)
    }
  }, [items.length])
  return (
    <div className="rail-wrap">
      <div className="rail" ref={ref} id={id}>
        {items.map((p) => (
          <div className="rail-item" key={p.id}>
            <ProductCard product={p} />
          </div>
        ))}
      </div>
      {items.length > 1 && (
        <div className="rail-nav">
          <button
            aria-label="Scroll products left"
            disabled={edges.left}
            onClick={() =>
              ref.current.scrollBy({
                left: -ref.current.clientWidth * 0.8,
                behavior: reduce ? 'instant' : 'smooth',
              })
            }
          >
            <ArrowLeft size={17} />
          </button>
          <button
            aria-label="Scroll products right"
            disabled={edges.right}
            onClick={() =>
              ref.current.scrollBy({
                left: ref.current.clientWidth * 0.8,
                behavior: reduce ? 'instant' : 'smooth',
              })
            }
          >
            <ArrowRight size={17} />
          </button>
        </div>
      )}
    </div>
  )
}

export function ProductPurchase({
  product,
  compact = false,
  initialOptions = {},
  initialQuantity = 1,
  editLineId = null,
  onPriceChange,
}) {
  const { addItem, editItem, fitPreferences } = useStore()
  const [options, setOptions] = useState(() => ({
    ...normalizeOptions(product, initialOptions),
    ...(product.group === 'Rings' && !initialOptions.size ? { size: '' } : {}),
  }))
  const [quantity, setQuantity] = useState(initialQuantity)
  const [error, setError] = useState('')
  const [sizeOpen, setSizeOpen] = useState(false)
  const price = configuredPrice(product, options)
  const errorId = useId()
  const set = (key, value) => {
    setOptions((current) => ({ ...current, [key]: value }))
    setError('')
  }
  useEffect(() => {
    onPriceChange?.(price, options)
  }, [price, options, onPriceChange])
  const submit = (event) => {
    event.preventDefault()
    if (product.group === 'Rings' && !options.size) {
      setError('Please choose your ring size before adding this piece.')
      return
    }
    if (editLineId) editItem(editLineId, product, options, quantity)
    else addItem(product, options, quantity)
  }
  return (
    <form className="purchase-controls" onSubmit={submit}>
      <div className="option-block">
        <div className="option-label">
          Metal <span>{options.metal}</span>
        </div>
        <MetalColorSelector
          value={options.metal}
          onChange={(value) => set('metal', value)}
          colors={product.colors}
        />
      </div>
      {product.group === 'Rings' && (
        <div className="option-block">
          <div className="option-label">
            Ring size{' '}
            <button
              type="button"
              className="underlined-button"
              onClick={() => setSizeOpen(true)}
            >
              Find your fit
            </button>
          </div>
          <RingSizeSelector
            value={options.size}
            onChange={(value) => set('size', value)}
          />
        </div>
      )}
      {product.group === 'Necklaces' && (
        <div className="option-block">
          <div className="option-label">
            Chain length{' '}
            <button
              type="button"
              className="underlined-button"
              onClick={() => setSizeOpen(true)}
            >
              Length guide
            </button>
          </div>
          <NecklaceLengthSelector
            value={options.length}
            onChange={(value) => set('length', value)}
          />
        </div>
      )}
      {product.group === 'Bracelets' && (
        <div className="option-block">
          <div className="option-label">
            Bracelet size{' '}
            <button
              type="button"
              className="underlined-button"
              onClick={() => setSizeOpen(true)}
            >
              Find your fit
            </button>
          </div>
          <Choices
            label="Bracelet size"
            values={braceletSizes}
            value={options.size}
            onChange={(value) => set('size', value)}
          />
        </div>
      )}
      {fitPreferences[product.group] &&
        options[product.group === 'Necklaces' ? 'length' : 'size'] !==
          fitPreferences[product.group] && (
          <div className="saved-fit-suggestion">
            <span>
              Your saved guide: {product.group === 'Rings' ? 'US ' : ''}
              {fitPreferences[product.group]}
            </span>
            <button
              type="button"
              className="underlined-button"
              onClick={() =>
                set(
                  product.group === 'Necklaces' ? 'length' : 'size',
                  fitPreferences[product.group]
                )
              }
            >
              Use saved fit
            </button>
          </div>
        )}
      {options.customized && (
        <p className="small-note">
          Custom details retained:{' '}
          {Object.entries(options)
            .filter(([key]) =>
              ['stone', 'finish', 'design', 'pendant'].includes(key)
            )
            .map(([key, value]) => `${key}: ${value}`)
            .join(', ')}
          .
        </p>
      )}
      {(!compact || editLineId) && (
        <div className="option-block">
          <div className="option-label">Quantity</div>
          <Quantity value={quantity} onChange={setQuantity} />
        </div>
      )}
      {error && (
        <p id={errorId} role="alert" className="field-error">
          {error}
        </p>
      )}
      <div className="purchase-row">
        <button
          type="submit"
          className="button button-dark purchase-button"
          disabled={!product.available}
          aria-describedby={error ? errorId : undefined}
        >
          <span>
            {!product.available
              ? 'Currently unavailable'
              : editLineId
                ? 'Update selection'
                : 'Add to bag'}
          </span>
          {product.available && <span>{money(price * quantity)}</span>}
          <ArrowRight size={16} />
        </button>
        <WishlistButton product={product} className="purchase-wishlist" />
      </div>
      <p className="small-note purchase-note">
        Sample piece and pricing. No payment or shipping takes place.
      </p>
      <SizeGuide
        open={sizeOpen}
        onClose={() => setSizeOpen(false)}
        group={product.group}
        selected={product.group === 'Necklaces' ? options.length : options.size}
        onSelect={(value) =>
          set(product.group === 'Necklaces' ? 'length' : 'size', value)
        }
      />
    </form>
  )
}
export function Quantity({ value, onChange }) {
  return (
    <div className="quantity">
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <Minus size={14} />
      </button>
      <span aria-live="polite">{value}</span>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={value >= 9}
        onClick={() => onChange(value + 1)}
      >
        <Plus size={14} />
      </button>
    </div>
  )
}
export function ProductZoom({ image, alt, onOpen }) {
  const imageRef = useRef(null)
  return (
    <div
      className="gallery-main"
      onPointerMove={(event) => {
        if (event.pointerType !== 'mouse') return
        const box = event.currentTarget.getBoundingClientRect()
        imageRef.current.style.transformOrigin = `${((event.clientX - box.left) / box.width) * 100}% ${((event.clientY - box.top) / box.height) * 100}%`
      }}
    >
      <img ref={imageRef} src={image} alt={alt} />
      <button
        className="gallery-zoom icon-button"
        type="button"
        onClick={onOpen}
        aria-label="Open fullscreen image"
      >
        <ZoomIn size={20} />
      </button>
    </div>
  )
}
export function ProductGallery({ product }) {
  const [active, setActive] = useState(0)
  const [fullscreen, setFullscreen] = useState(false)
  const [zoomed, setZoomed] = useState(false)
  const views = [
    { image: product.image, label: 'Product photograph' },
    {
      image: product.imageAlt || product.image,
      label: 'Editorial inspiration',
    },
  ]
  const next = (direction) => {
    setActive((current) => (current + direction + views.length) % views.length)
    setZoomed(false)
  }
  return (
    <div className="product-gallery">
      <ProductZoom
        image={views[active].image}
        alt={`${product.name}: ${views[active].label}`}
        onOpen={() => setFullscreen(true)}
      />
      <div className="gallery-caption">
        <span>{views[active].label}</span>
        <span>
          {active + 1} / {views.length}
        </span>
      </div>
      <div className="gallery-thumbs">
        {views.map((view, index) => (
          <button
            key={index}
            type="button"
            className={active === index ? 'active' : ''}
            onClick={() => {
              setActive(index)
              setZoomed(false)
            }}
            aria-label={`View ${view.label.toLowerCase()}`}
            aria-pressed={active === index}
          >
            <img src={view.image} alt="" />
          </button>
        ))}
      </div>
      <p className="small-note">
        Illustrative demo photography. Editorial images show collection
        inspiration, not alternate product angles.
      </p>
      <Dialog
        open={fullscreen}
        onClose={() => setFullscreen(false)}
        label={`${product.name} image viewer`}
        className="image-viewer"
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') {
            event.preventDefault()
            next(1)
          }
          if (event.key === 'ArrowLeft') {
            event.preventDefault()
            next(-1)
          }
        }}
      >
        <div className="viewer-heading">
          <span>{product.name}</span>
          <div>
            <button
              type="button"
              className="icon-button"
              aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
              onClick={() => setZoomed(!zoomed)}
            >
              {zoomed ? <ZoomOut size={20} /> : <ZoomIn size={20} />}
            </button>
            <button
              className="icon-button"
              aria-label="Close image viewer"
              onClick={() => setFullscreen(false)}
            >
              <X size={22} />
            </button>
          </div>
        </div>
        <div className={`viewer-stage ${zoomed ? 'is-zoomed' : ''}`}>
          <img
            src={views[active].image}
            alt={`${product.name}: ${views[active].label}`}
            onDoubleClick={() => setZoomed(!zoomed)}
          />
        </div>
        <div className="viewer-controls">
          <button
            className="icon-button"
            aria-label="Previous image"
            onClick={() => next(-1)}
          >
            <ArrowLeft size={22} />
          </button>
          <span aria-live="polite">
            {views[active].label} / {active + 1} of {views.length}
          </span>
          <button
            className="icon-button"
            aria-label="Next image"
            onClick={() => next(1)}
          >
            <ArrowRight size={22} />
          </button>
        </div>
      </Dialog>
    </div>
  )
}

export function CartItem({ item, drawer = false }) {
  const { updateQuantity, removeItem, setCartOpen, openQuickView } = useStore()
  const closeDrawer = () => {
    if (drawer) setCartOpen(false)
  }
  const product = productById(item.productId)
  return (
    <div className={`cart-item ${drawer ? 'cart-item-drawer' : ''}`}>
      <Link to={`/product/${item.productId}`} onClick={closeDrawer}>
        <img src={item.image} alt={item.name} />
      </Link>
      <div className="cart-item-details">
        <div className="cart-item-heading">
          <Link to={`/product/${item.productId}`} onClick={closeDrawer}>
            {item.name}
          </Link>
          <span>{money(item.price * item.quantity)}</span>
        </div>
        <p>
          {Object.entries(item.options)
            .filter(([key]) => key !== 'customized')
            .map(([key, value]) => `${key}: ${value}`)
            .join(' / ')}
        </p>
        <div className="cart-item-actions">
          <Quantity
            value={item.quantity}
            onChange={(value) => updateQuantity(item.lineId, value)}
          />
          {product && (
            <button
              className="underlined-button"
              type="button"
              onClick={() =>
                openQuickView(product, item.options, item.lineId, item.quantity)
              }
            >
              Edit
            </button>
          )}
          <button
            className="underlined-button"
            type="button"
            onClick={() => removeItem(item.lineId)}
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  )
}
export function GiftOptions() {
  const { gift, setGift } = useStore()
  const id = useId()
  return (
    <div className="gift-options">
      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={gift.wrap}
          onChange={(event) => setGift({ ...gift, wrap: event.target.checked })}
        />
        <span>
          Make it a gift <small>Sample wrapping, from $12</small>
        </span>
      </label>
      {gift.wrap && (
        <div className="gift-fields">
          <label htmlFor={`${id}-packaging`}>Gift packaging</label>
          <select
            id={`${id}-packaging`}
            value={gift.packaging}
            onChange={(event) =>
              setGift({ ...gift, packaging: event.target.value })
            }
          >
            <option value="Signature">Signature wrapping - $12</option>
            <option value="Deluxe">Deluxe keepsake box - $20</option>
          </select>
          <label htmlFor={`${id}-message`}>
            Personal message <span className="muted">(optional)</span>
          </label>
          <textarea
            id={`${id}-message`}
            maxLength={180}
            value={gift.message}
            onChange={(event) =>
              setGift({ ...gift, message: event.target.value })
            }
            placeholder="A little note, just for them"
          />
          <small>{gift.message.length}/180 characters</small>
          {gift.message && (
            <div className="gift-preview">
              <span>YOUR NOTE</span>
              <p>{gift.message}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
export function OrderSummary({ delivery, compact = false }) {
  const { bag, subtotal, discount, wrapping, coupon } = useStore()
  const shipping = delivery ? deliveryPrice(delivery, subtotal) : 0
  return (
    <div className="order-summary">
      <h2>Order summary</h2>
      {compact &&
        bag.map((item) => (
          <div className="summary-line" key={item.lineId}>
            <span>
              {item.name} <span className="muted">x {item.quantity}</span>
            </span>
            <span>{money(item.price * item.quantity)}</span>
          </div>
        ))}
      <div className="summary-line">
        <span>Subtotal</span>
        <span>{money(subtotal)}</span>
      </div>
      {discount > 0 && (
        <div className="summary-line">
          <span>Demo discount ({coupon})</span>
          <span>-{money(discount)}</span>
        </div>
      )}
      {wrapping > 0 && (
        <div className="summary-line">
          <span>Gift wrapping</span>
          <span>{money(wrapping)}</span>
        </div>
      )}
      {delivery && (
        <div className="summary-line">
          <span>{delivery} delivery</span>
          <span>{shipping ? money(shipping) : 'Complimentary'}</span>
        </div>
      )}
      <div className="summary-line summary-total">
        <span>
          Total <small>USD</small>
        </span>
        <span>
          {money(roundMoney(subtotal - discount + wrapping + shipping))}
        </span>
      </div>
      <p className="small-note">
        {delivery
          ? 'Payment-free demonstration. Nothing will be charged.'
          : 'Sample delivery calculated at checkout.'}
      </p>
    </div>
  )
}
export function EmptyState({
  title,
  text,
  to = '/shop',
  action = 'Explore the collection',
  icon: Icon = Heart,
}) {
  return (
    <div className="empty-state">
      <Icon size={38} strokeWidth={1} />
      <h2>{title}</h2>
      <p>{text}</p>
      <Link className="button button-dark" to={to}>
        {action}
        <ArrowRight size={15} />
      </Link>
    </div>
  )
}
export function Newsletter() {
  const [email, setEmail] = useState('')
  const [saved, setSaved] = useLocalStorage('newsletter', null, (value) =>
    typeof value === 'string' ? value : null
  )
  return (
    <section className="newsletter">
      <div className="newsletter-inner">
        <div>
          <Eyebrow>AN INVITATION TO SOMETHING BEAUTIFUL</Eyebrow>
          <h2>Enter the world of GEMORA.</h2>
          <p>
            New collections, considered stories, and the art of the everyday.
          </p>
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            if (event.currentTarget.reportValidity()) setSaved(email.trim())
          }}
        >
          {saved ? (
            <div className="newsletter-confirmation" role="status">
              <Check size={21} />
              <div>
                <p>You are on the list.</p>
                <small>Saved in this browser only. No emails are sent.</small>
                <button
                  type="button"
                  className="underlined-button"
                  onClick={() => {
                    setSaved(null)
                    setEmail('')
                  }}
                >
                  Use another email
                </button>
              </div>
            </div>
          ) : (
            <>
              <label className="sr-only" htmlFor="newsletter-email">
                Email address
              </label>
              <div className="newsletter-input">
                <input
                  id="newsletter-email"
                  type="email"
                  placeholder="Your email address"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
                <button type="submit" aria-label="Subscribe to newsletter">
                  <ArrowRight size={20} />
                </button>
              </div>
              <small>A local demo subscription. No emails will be sent.</small>
            </>
          )}
        </form>
      </div>
    </section>
  )
}
export function ReviewCard({ review }) {
  return (
    <blockquote className="review">
      <Stars value={review.stars} size={13} />
      <p>{review.text}</p>
      <cite>
        {review.name} <span>{review.piece}</span>
      </cite>
    </blockquote>
  )
}
export function ReviewsCarousel({ reviews }) {
  const [index, setIndex] = useState(0)
  const reduce = useReducedMotion()
  return (
    <div className="review-carousel">
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, y: reduce ? 0 : 9 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
        >
          <ReviewCard review={reviews[index]} />
        </motion.div>
      </AnimatePresence>
      <div className="reviews-nav">
        <button
          aria-label="Previous review"
          onClick={() =>
            setIndex((index - 1 + reviews.length) % reviews.length)
          }
        >
          <ArrowLeft size={18} />
        </button>
        <span aria-live="polite">
          {String(index + 1).padStart(2, '0')} /{' '}
          {String(reviews.length).padStart(2, '0')}
        </span>
        <button
          aria-label="Next review"
          onClick={() => setIndex((index + 1) % reviews.length)}
        >
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  )
}
export function FAQAccordion({ items }) {
  return (
    <div className="faq-list">
      {items.map((item) => (
        <details key={item.question}>
          <summary>
            {item.question}
            <Plus size={18} />
          </summary>
          <p>{item.answer}</p>
        </details>
      ))}
    </div>
  )
}
export function TrustRow() {
  return (
    <div className="product-help">
      <Link to="/shipping">Sample delivery</Link>
      <Link to="/returns">Returns information</Link>
      <Link to="/care">Care guide</Link>
    </div>
  )
}
