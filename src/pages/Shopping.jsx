import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  Heart,
  ShoppingBag,
  X,
} from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { products } from '../data/products'
import { money } from '../utils/commerce'
import { validateCheckout } from '../utils/validation'
import { downloadDemoReceipt } from '../utils/receipt'
import {
  CartItem,
  EmptyState,
  Eyebrow,
  GiftOptions,
  OrderSummary,
  ProductGrid,
  SectionHeading,
  TextLink,
} from '../components/ShopComponents'
import Dialog from '../components/Dialog'
import { CompareLink } from '../components/CompareButton'

const occasions = [
  'Birthday Gifts',
  'Anniversary Gifts',
  'Wedding Gifts',
  'Just Because',
]
export function Gifting() {
  const [params] = useSearchParams()
  const { setGiftFinderOpen } = useStore()
  const occasion = params.get('occasion') || ''
  const suggested = (
    occasion.includes('Wedding')
      ? products.filter((item) => item.stone === 'Diamond')
      : occasion.includes('Birthday')
        ? products.filter((item) => item.price < 250)
        : occasion.includes('Anniversary')
          ? products.filter(
              (item) => item.group === 'Bracelets' || item.group === 'Rings'
            )
          : products.filter(
              (item) => item.category === 'Gift Sets' || item.stone === 'Pearl'
            )
  )
    .filter((item) => item.available)
    .slice(0, 4)
  return (
    <>
      <section className="gifting-hero">
        <div>
          <Eyebrow light>THE GEMORA GIFT EDIT</Eyebrow>
          <h1>
            Some things
            <br />
            <em>say everything.</em>
          </h1>
          <p>
            For a moment, a milestone, or simply because. A little thought goes
            a long way.
          </p>
          <button
            className="button button-light"
            onClick={() => setGiftFinderOpen(true)}
          >
            Find their perfect gift <ArrowRight size={16} />
          </button>
        </div>
      </section>
      <section className="section-shell gift-edit-section">
        <SectionHeading
          eyebrow="A MEANINGFUL LITTLE SOMETHING"
          title="For every kind of occasion."
        />
        <div className="gift-category-grid">
          {occasions.map((item) => (
            <Link
              key={item}
              aria-current={occasion === item ? 'page' : undefined}
              to={`/gifting?occasion=${encodeURIComponent(item)}`}
            >
              {item}
              <ArrowRight size={17} />
            </Link>
          ))}
          <Link to="/shop?max=100">
            Gifts under $100
            <ArrowRight size={17} />
          </Link>
          <Link to="/shop?max=250">
            Gifts under $250
            <ArrowRight size={17} />
          </Link>
          <Link to="/collections/diamond-dreams">
            A little more extraordinary
            <ArrowRight size={17} />
          </Link>
          <Link to="/gifting">
            Explore all gifts
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>
      <section className="section-shell gift-recommendations">
        <SectionHeading
          eyebrow="CHOSEN WITH CARE"
          title={occasion || 'Thoughtful favorites.'}
          link="/collections/gift-collection"
          linkLabel="Explore the edit"
        />
        <ProductGrid items={suggested} />
      </section>
      <section className="gift-personalize">
        <div>
          <Eyebrow>THE FINISHING TOUCH</Eyebrow>
          <h2>A little more personal.</h2>
          <p>
            Choose sample wrapping and write a note that could only come from
            you. Your choices stay with your shopping bag.
          </p>
          <p className="small-note">
            Gift wrapping is a local demonstration, not a fulfillment service.
          </p>
        </div>
        <GiftOptions />
      </section>
    </>
  )
}
export function Wishlist() {
  const { wishlist, clearWishlist } = useStore()
  const [confirm, setConfirm] = useState(false)
  const saved = products.filter((product) => wishlist.includes(product.id))
  return (
    <section className="section-shell standard-page">
      <div className="page-title-row">
        <div>
          <Eyebrow>YOUR PERSONAL EDIT</Eyebrow>
          <h1>A few things you love.</h1>
          <p>Your wishlist, quietly waiting for you.</p>
        </div>
        {saved.length > 0 && (
          <div className="wishlist-tools">
            <span>
              {saved.length} {saved.length === 1 ? 'piece' : 'pieces'}
            </span>
            <button
              className="underlined-button"
              onClick={() => setConfirm(true)}
            >
              Clear wishlist
            </button>
          </div>
        )}
      </div>
      {saved.length ? (
        <>
          <div className="wishlist-compare-note">
            <p>Choosing between favorites? Consider them side by side.</p>
            <CompareLink />
          </div>
          <ProductGrid items={saved} showCompare />
        </>
      ) : (
        <EmptyState
          icon={Heart}
          title="A little room for love."
          text="Save the pieces that catch your eye. They will be here when you come back."
        />
      )}
      <Dialog
        open={confirm}
        onClose={() => setConfirm(false)}
        label="Clear wishlist"
        className="confirm-dialog"
      >
        <div className="dialog-heading">
          <h2>Start a new edit?</h2>
          <button
            className="icon-button"
            aria-label="Close confirmation"
            onClick={() => setConfirm(false)}
          >
            <X />
          </button>
        </div>
        <p>This removes all {saved.length} saved pieces from your wishlist.</p>
        <div className="confirm-actions">
          <button
            className="button button-outline"
            data-autofocus
            onClick={() => setConfirm(false)}
          >
            Keep my pieces
          </button>
          <button
            className="button button-dark"
            onClick={() => {
              clearWishlist()
              setConfirm(false)
            }}
          >
            Clear wishlist
          </button>
        </div>
      </Dialog>
    </section>
  )
}
export function Bag() {
  const { bag, coupon, setCoupon, applyCoupon } = useStore()
  const [code, setCode] = useState(coupon)
  return (
    <section className="section-shell standard-page bag-page">
      <div className="page-title-row">
        <div>
          <Eyebrow>YOUR SELECTION</Eyebrow>
          <h1>Beautiful things, nearly yours.</h1>
          <p>Your shopping bag. A payment-free demonstration.</p>
        </div>
        <span>{bag.reduce((sum, item) => sum + item.quantity, 0)} items</span>
      </div>
      {!bag.length ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your next story starts here."
          text="Find something beautiful to make your own."
        />
      ) : (
        <div className="bag-layout">
          <div>
            <div className="bag-items">
              {bag.map((item) => (
                <CartItem key={item.lineId} item={item} />
              ))}
            </div>
            <div className="bag-gift">
              <h2>A thoughtful extra.</h2>
              <GiftOptions />
            </div>
            <Link to="/shop" className="text-link">
              <ArrowLeft size={15} /> Continue exploring
            </Link>
          </div>
          <aside className="bag-aside">
            <OrderSummary />
            <form
              className="coupon-form"
              onSubmit={(event) => {
                event.preventDefault()
                applyCoupon(code)
              }}
            >
              <label htmlFor="coupon">Demo discount code</label>
              <div>
                <input
                  id="coupon"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder="Enter code"
                />
                <button type="submit">Apply</button>
              </div>
              <small>Try GEMORA10 or WELCOME25.</small>
              {coupon && (
                <button
                  className="underlined-button"
                  type="button"
                  onClick={() => {
                    setCoupon('')
                    setCode('')
                  }}
                >
                  Remove {coupon}
                </button>
              )}
            </form>
            <Link to="/checkout" className="button button-dark full-width">
              Continue to demo checkout <ArrowRight size={16} />
            </Link>
            <p className="small-note">
              No payment will be requested. No real order will be placed.
            </p>
          </aside>
        </div>
      )}
    </section>
  )
}
const checkoutLabels = [
  'Details',
  'Address',
  'Delivery',
  'Review',
  'Confirmation',
]
export function CheckoutSteps({ step }) {
  return (
    <ol className="checkout-steps" aria-label="Checkout progress">
      {checkoutLabels.map((label, index) => (
        <li
          key={label}
          className={
            step === index ? 'current' : step > index ? 'complete' : ''
          }
          aria-current={step === index ? 'step' : undefined}
        >
          <span>{step > index ? <Check size={13} /> : index + 1}</span>
          {label}
        </li>
      ))}
    </ol>
  )
}
function DemoOrderDetails({ order }) {
  return (
    <div className="demo-order-details">
      {order.items.map((item) => (
        <div key={item.lineId}>
          <div className="summary-line">
            <span>
              {item.name} x {item.quantity}
            </span>
            <span>{money(item.price * item.quantity)}</span>
          </div>
          <p className="small-note">
            {Object.entries(item.options)
              .map(([key, value]) => `${key}: ${value}`)
              .join(' / ')}
          </p>
        </div>
      ))}
      <div className="summary-line">
        <span>Subtotal</span>
        <span>{money(order.subtotal)}</span>
      </div>
      {order.discount > 0 && (
        <div className="summary-line">
          <span>Demo discount</span>
          <span>-{money(order.discount)}</span>
        </div>
      )}
      {order.wrapping > 0 && (
        <div className="summary-line">
          <span>{order.gift.packaging} gift wrapping</span>
          <span>{money(order.wrapping)}</span>
        </div>
      )}
      <div className="summary-line">
        <span>{order.delivery} delivery</span>
        <span>{order.shipping ? money(order.shipping) : 'Complimentary'}</span>
      </div>
      {order.gift.wrap && order.gift.message && (
        <p className="small-note">Gift message: {order.gift.message}</p>
      )}
      <div className="summary-line summary-total">
        <span>Demo total</span>
        <span>{money(order.total)}</span>
      </div>
    </div>
  )
}
function DemoHistoryItem({ order }) {
  return (
    <details className="account-order">
      <summary>
        <span>
          <strong>{order.reference}</strong>
          <small>
            {order.date} / {order.items.length}{' '}
            {order.items.length === 1 ? 'piece' : 'pieces'}
          </small>
        </span>
        <span>
          {money(order.total)} <ArrowRight size={14} />
        </span>
      </summary>
      <DemoOrderDetails order={order} />
      <button className="text-link" onClick={() => downloadDemoReceipt(order)}>
        Download demo receipt <Download size={14} />
      </button>
    </details>
  )
}
const fields = {
  name: {
    label: 'Full name',
    autoComplete: 'name',
    placeholder: 'Alex Morgan',
  },
  email: {
    label: 'Email address',
    autoComplete: 'email',
    type: 'email',
    placeholder: 'you@example.com',
  },
  phone: {
    label: 'Phone number',
    autoComplete: 'tel',
    type: 'tel',
    placeholder: '+1 555 010 2030',
  },
  country: {
    label: 'Country',
    autoComplete: 'country-name',
    placeholder: 'United States',
  },
  address: {
    label: 'Street address',
    autoComplete: 'street-address',
    placeholder: '12 Pearl Lane',
  },
  city: {
    label: 'City',
    autoComplete: 'address-level2',
    placeholder: 'New York',
  },
  postal: {
    label: 'Postal code',
    autoComplete: 'postal-code',
    placeholder: '10012',
  },
}
export function Checkout() {
  const { bag, gift, profile, setProfile, placeDemoOrder, orders, subtotal } =
    useStore()
  const [params, setParams] = useSearchParams()
  const [step, setStep] = useState(0)
  const [details, setDetails] = useState(profile)
  const [delivery, setDelivery] = useState('Standard')
  const [errors, setErrors] = useState({})
  const [completed, setCompleted] = useState(null)
  const order =
    completed ||
    orders.find((item) => item.reference === params.get('reference'))
  const stepHeading = useRef(null)
  useEffect(() => {
    if (step > 0) stepHeading.current?.focus({ preventScroll: true })
  }, [step])
  const next = (event) => {
    event.preventDefault()
    const nextErrors = validateCheckout(details, step)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) {
      document.getElementById(`checkout-${Object.keys(nextErrors)[0]}`)?.focus()
      return
    }
    setStep((current) => current + 1)
  }
  const confirm = () => {
    const nextErrors = validateCheckout(details, 3)
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      setStep(0)
      return
    }
    const result = placeDemoOrder(
      Object.fromEntries(
        Object.entries(details).map(([key, value]) => [
          key,
          typeof value === 'string' ? value.trim() : value,
        ])
      ),
      delivery
    )
    if (!result) return
    setProfile(details)
    setCompleted(result)
    setParams(
      { reference: result.reference },
      { replace: true, state: { scrollToTop: true } }
    )
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  if (order)
    return (
      <section className="section-shell checkout-confirmation">
        <CheckoutSteps step={4} />
        <div className="confirmation-icon">
          <Check size={28} />
        </div>
        <Eyebrow>YOUR DEMONSTRATION IS COMPLETE</Eyebrow>
        <h1>
          Thank you for dreaming
          <br />
          <em>with GEMORA.</em>
        </h1>
        <p>
          Your demo reference is <strong>{order.reference}</strong>.
        </p>
        <p>No payment was taken and no real order was placed.</p>
        <div className="confirmation-summary">
          <h2>Your demo summary</h2>
          <DemoOrderDetails order={order} />
          <button
            className="text-link"
            onClick={() => downloadDemoReceipt(order)}
          >
            Download demo receipt <Download size={14} />
          </button>
        </div>
        <div className="confirmation-actions">
          <Link className="button button-dark" to="/account?tab=orders">
            View demo order history <ArrowRight size={16} />
          </Link>
          <TextLink to="/shop">Continue exploring</TextLink>
        </div>
      </section>
    )
  if (!bag.length)
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Your bag is waiting."
        text="Choose a piece before beginning the demo checkout."
      />
    )
  return (
    <section className="section-shell checkout-page">
      <div className="checkout-heading">
        <Eyebrow>A LITTLE CLOSER TO YOURS</Eyebrow>
        <h1>Demo checkout.</h1>
        <p>No payment details. No real order. Just a little possibility.</p>
      </div>
      <CheckoutSteps step={step} />
      <div className="checkout-layout">
        <div className="checkout-form-area">
          {step < 2 && (
            <form onSubmit={next} noValidate>
              <h2 tabIndex={-1} ref={stepHeading}>
                {step === 0
                  ? 'First, a little about you.'
                  : 'Where should we imagine sending it?'}
              </h2>
              <p>Your demonstration details stay in this browser.</p>
              <div className="form-grid">
                {(step === 0
                  ? ['name', 'email', 'phone']
                  : ['country', 'address', 'city', 'postal']
                ).map((key) => (
                  <label
                    className={
                      ['name', 'country', 'address'].includes(key)
                        ? 'form-full'
                        : ''
                    }
                    key={key}
                    htmlFor={`checkout-${key}`}
                  >
                    {fields[key].label}
                    <input
                      id={`checkout-${key}`}
                      autoComplete={fields[key].autoComplete}
                      type={fields[key].type || 'text'}
                      placeholder={fields[key].placeholder}
                      required
                      value={details[key]}
                      onChange={(event) => {
                        setDetails({ ...details, [key]: event.target.value })
                        setErrors({ ...errors, [key]: '' })
                      }}
                      aria-invalid={!!errors[key]}
                      aria-describedby={
                        errors[key] ? `${key}-error` : undefined
                      }
                    />
                    {errors[key] && (
                      <span id={`${key}-error`} className="field-error">
                        {errors[key]}
                      </span>
                    )}
                  </label>
                ))}
              </div>
              <div className="checkout-buttons">
                {step > 0 && (
                  <button
                    type="button"
                    className="underlined-button"
                    onClick={() => setStep(step - 1)}
                  >
                    Back
                  </button>
                )}
                <button className="button button-dark" type="submit">
                  {step === 0 ? 'Continue to shipping' : 'Continue to delivery'}
                  <ArrowRight size={16} />
                </button>
              </div>
            </form>
          )}
          {step === 2 && (
            <form onSubmit={next}>
              <h2 ref={stepHeading} tabIndex={-1}>
                Choose your delivery.
              </h2>
              <p>Sample delivery times and fees, for this demonstration.</p>
              <fieldset className="delivery-options">
                <legend className="sr-only">Delivery method</legend>
                {['Standard', 'Express'].map((method) => (
                  <label key={method}>
                    <input
                      type="radio"
                      name="delivery"
                      value={method}
                      checked={delivery === method}
                      onChange={() => setDelivery(method)}
                    />
                    <span>
                      <strong>{method} delivery</strong>
                      <small>
                        {method === 'Standard'
                          ? 'Sample estimate: 5-7 business days'
                          : 'Sample estimate: 2-3 business days'}
                      </small>
                    </span>
                    <b>
                      {method === 'Express'
                        ? '$22'
                        : subtotal >= 250
                          ? 'Complimentary'
                          : '$8'}
                    </b>
                  </label>
                ))}
              </fieldset>
              <div className="checkout-buttons">
                <button
                  type="button"
                  className="underlined-button"
                  onClick={() => setStep(1)}
                >
                  Back
                </button>
                <button className="button button-dark" type="submit">
                  Review your selection <ArrowRight size={16} />
                </button>
              </div>
            </form>
          )}
          {step === 3 && (
            <div className="review-order">
              <h2 ref={stepHeading} tabIndex={-1}>
                One last look.
              </h2>
              <p>
                Review your pieces and details before completing this local
                simulation.
              </p>
              <div className="review-address">
                <strong>{details.name}</strong>
                <span>
                  {details.email} / {details.phone}
                </span>
                <span>
                  {details.address}, {details.city}, {details.postal},{' '}
                  {details.country}
                </span>
                <span>{delivery} delivery</span>
                <button
                  className="underlined-button"
                  onClick={() => setStep(0)}
                >
                  Edit details
                </button>
              </div>
              {bag.map((item) => (
                <div className="checkout-item" key={item.lineId}>
                  <img src={item.image} alt={item.name} />
                  <div>
                    <strong>
                      {item.name} x {item.quantity}
                    </strong>
                    <p>
                      {Object.entries(item.options)
                        .map(([key, value]) => `${key}: ${value}`)
                        .join(' / ')}
                    </p>
                  </div>
                  <span>{money(item.price * item.quantity)}</span>
                </div>
              ))}
              {gift.wrap && (
                <p className="small-note">
                  {gift.packaging} sample wrapping
                  {gift.message ? ` / Gift message: ${gift.message}` : ''}
                </p>
              )}
              <p className="demo-notice">
                Your demo reference will be saved locally. No payment is
                collected and no physical items will be sent.
              </p>
              <div className="checkout-buttons">
                <button
                  className="underlined-button"
                  onClick={() => setStep(2)}
                >
                  Back
                </button>
                <button className="button button-dark" onClick={confirm}>
                  Complete demo checkout <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
        <aside>
          <OrderSummary delivery={delivery} compact />
        </aside>
      </div>
    </section>
  )
}
export function Account() {
  const {
    profile,
    setProfile,
    orders,
    notify,
    wishlist,
    fitPreferences,
    setFitPreference,
  } = useStore()
  const [params] = useSearchParams()
  const [tab, setTab] = useState(
    params.get('tab') === 'orders' ? 'Order history' : 'Profile'
  )
  const [form, setForm] = useState(profile)
  const save = (event) => {
    event.preventDefault()
    setProfile(form)
    notify('Your demo account has been saved', 'Stored in this browser only.')
  }
  const change = (name) => (event) =>
    setForm({ ...form, [name]: event.target.value })
  return (
    <section className="section-shell standard-page account-page">
      <div className="page-title-row">
        <div>
          <Eyebrow>YOUR GEMORA WORLD</Eyebrow>
          <h1>A space of your own.</h1>
          <p>A local demonstration account. No sign-in required.</p>
        </div>
      </div>
      <div className="account-layout">
        <nav className="account-tabs" aria-label="Account sections">
          {['Profile', 'Addresses', 'Order history', 'Preferences'].map(
            (item) => (
              <button
                key={item}
                className={tab === item ? 'active' : ''}
                aria-pressed={tab === item}
                onClick={() => setTab(item)}
              >
                {item}
                <ArrowRight size={15} />
              </button>
            )
          )}
          <Link to="/wishlist">
            Wishlist ({wishlist.length})<ArrowRight size={15} />
          </Link>
        </nav>
        <div className="account-content">
          {['Profile', 'Addresses'].includes(tab) && (
            <form onSubmit={save}>
              <h2>
                {tab === 'Profile' ? 'Profile information' : 'Saved address'}
              </h2>
              <div className="form-grid">
                {(tab === 'Profile'
                  ? ['name', 'email', 'phone']
                  : ['address', 'city', 'postal', 'country']
                ).map((key) => (
                  <label
                    key={key}
                    className={
                      ['name', 'address', 'country'].includes(key)
                        ? 'form-full'
                        : ''
                    }
                  >
                    {fields[key].label}
                    <input
                      type={fields[key].type || 'text'}
                      autoComplete={fields[key].autoComplete}
                      value={form[key]}
                      onChange={change(key)}
                      required={key !== 'phone'}
                    />
                  </label>
                ))}
              </div>
              <button className="button button-dark">
                {tab === 'Profile' ? 'Save profile' : 'Save address'}
                <ArrowRight size={15} />
              </button>
            </form>
          )}
          {tab === 'Order history' && (
            <div>
              <h2>Your demo stories.</h2>
              <p>Simulated checkouts, not real orders.</p>
              {orders.length ? (
                orders.map((order) => (
                  <DemoHistoryItem key={order.reference} order={order} />
                ))
              ) : (
                <p className="account-empty">
                  No demo checkouts yet. Your next chapter is waiting.
                </p>
              )}
            </div>
          )}
          {tab === 'Preferences' && (
            <form onSubmit={save}>
              <h2>Your preferences.</h2>
              <p>
                Remember your interests for this demo account. No messages are
                sent.
              </p>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={form.updates}
                  onChange={(event) =>
                    setForm({ ...form, updates: event.target.checked })
                  }
                />{' '}
                Remember my interest in collection updates
              </label>
              <button className="button button-dark">
                Save preferences <ArrowRight size={15} />
              </button>
              <section
                className="account-fit-preferences"
                aria-labelledby="saved-fit-title"
              >
                <h3 id="saved-fit-title">Your fitting notes.</h3>
                <p>
                  Only sizes you explicitly chose to remember appear here. These
                  are approximate sample guides, not confirmed measurements.
                </p>
                <dl>
                  {Object.entries(fitPreferences).map(([group, value]) => (
                    <div key={group}>
                      <dt>{group}</dt>
                      <dd>
                        {value
                          ? `${group === 'Rings' ? 'US ' : ''}${value}`
                          : 'Not saved'}
                        {value && (
                          <button
                            type="button"
                            className="underlined-button"
                            aria-label={`Forget saved ${group.toLowerCase()} fit`}
                            onClick={() => {
                              setFitPreference(group, '')
                              notify('Saved fitting note removed', group)
                            }}
                          >
                            Forget
                          </button>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
                <Link className="text-link" to="/size-guide">
                  Explore the fitting guides <ArrowRight size={14} />
                </Link>
              </section>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
