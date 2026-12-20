import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  UserRound,
  X,
} from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { collections } from '../data/collections'
import {
  BackToTop,
  CartDrawer,
  QuickViewModal,
  SearchOverlay,
  ToastNotification,
} from '../components/Overlays'
import Dialog from '../components/Dialog'
import GiftFinder from '../components/GiftFinder'
import BrandMark from '../components/BrandMark'

export function AnnouncementBar() {
  return (
    <div className="announcement">Discover timeless elegance with GEMORA.</div>
  )
}
export function MegaMenu({ close }) {
  return (
    <motion.div
      id="shop-menu"
      className="mega-menu"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="mega-inner">
        <div>
          <p className="mega-title">SHOP BY CATEGORY</p>
          {['Rings', 'Necklaces', 'Earrings', 'Bracelets', 'Fine Jewelry'].map(
            (item) => (
              <Link
                key={item}
                onClick={close}
                to={`/shop?category=${encodeURIComponent(item)}`}
              >
                {item}
              </Link>
            )
          )}
          <Link onClick={close} to="/shop">
            Explore all jewelry <ArrowRight size={14} />
          </Link>
        </div>
        <div>
          <p className="mega-title">THE COLLECTIONS</p>
          {collections.slice(0, 5).map((item) => (
            <Link
              key={item.slug}
              onClick={close}
              to={`/collections/${item.slug}`}
            >
              {item.name}
            </Link>
          ))}
        </div>
        <div>
          <p className="mega-title">A LITTLE GUIDANCE</p>
          <Link onClick={close} to="/gifting">
            The gifting edit
          </Link>
          <Link onClick={close} to="/studio">
            Make it your own
          </Link>
          <Link onClick={close} to="/size-guide">
            Find your fit
          </Link>
          <Link onClick={close} to="/compare">
            Compare your favorites
          </Link>
          <Link onClick={close} to="/journal">
            Stories & inspiration
          </Link>
        </div>
        <Link
          className="mega-feature"
          to="/collections/golden-edit"
          onClick={close}
        >
          <img src="/images/pendant.jpg" alt="A gold pendant resting on silk" />
          <span>
            The Golden Edit <ArrowRight size={14} />
          </span>
        </Link>
      </div>
    </motion.div>
  )
}
export function Navbar() {
  const { wishlist, bagCount, setCartOpen, setSearchOpen } = useStore()
  const [mega, setMega] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  useEffect(() => {
    setMega(false)
    setMobile(false)
  }, [location.pathname, location.search])
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  return (
    <header
      className={`site-header ${location.pathname === '/' ? 'is-home' : ''} ${scrolled ? 'scrolled' : ''}`}
      onMouseLeave={() => setMega(false)}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setMega(false)
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setMega(false)
      }}
    >
      <AnnouncementBar />
      <div className="main-nav">
        <button
          className="icon-button mobile-menu-button"
          aria-label="Open menu"
          onClick={() => setMobile(true)}
        >
          <Menu size={22} />
        </button>
        <nav className="nav-left" aria-label="Main navigation">
          <div className="nav-shop">
            <Link to="/shop" onMouseEnter={() => setMega(true)}>
              Shop
            </Link>
            <button
              type="button"
              aria-label="Toggle shop menu"
              aria-controls="shop-menu"
              aria-expanded={mega}
              onClick={() => setMega(!mega)}
            >
              <ChevronDown size={12} />
            </button>
          </div>
          <Link to="/collections" onMouseEnter={() => setMega(false)}>
            Collections
          </Link>
          <Link to="/gifting" onMouseEnter={() => setMega(false)}>
            Gifting
          </Link>
          <Link to="/story" onMouseEnter={() => setMega(false)}>
            Our Story
          </Link>
          <Link to="/journal" onMouseEnter={() => setMega(false)}>
            Journal
          </Link>
        </nav>
        <Link className="wordmark" to="/" aria-label="GEMORA home">
          GEMORA<span>FINE JEWELRY</span>
        </Link>
        <div className="nav-actions">
          <button
            className="icon-button"
            aria-label="Search"
            onClick={() => {
              setMega(false)
              setSearchOpen(true)
            }}
          >
            <Search size={20} />
          </button>
          <Link
            className="icon-button account-icon"
            to="/account"
            aria-label="Account"
          >
            <UserRound size={20} />
          </Link>
          <Link
            className="icon-button count-icon"
            to="/wishlist"
            aria-label={`Wishlist, ${wishlist.length} items`}
          >
            <Heart size={20} />
            {wishlist.length > 0 && <span>{wishlist.length}</span>}
          </Link>
          <button
            className="icon-button count-icon"
            aria-label={`Shopping bag, ${bagCount} items`}
            onClick={() => {
              setMega(false)
              setCartOpen(true)
            }}
          >
            <ShoppingBag size={20} />
            {bagCount > 0 && <span>{bagCount}</span>}
          </button>
        </div>
      </div>
      <nav className="category-nav" aria-label="Jewelry categories">
        <Link to="/">Home</Link>
        {['Rings', 'Necklaces', 'Earrings', 'Bracelets'].map((item) => (
          <Link key={item} to={`/shop?category=${item}`}>
            {item}
          </Link>
        ))}
        <Link to="/collections/wedding-collection">The Wedding Edit</Link>
        <Link to="/studio">Customization</Link>
      </nav>
      <AnimatePresence>
        {mega && <MegaMenu close={() => setMega(false)} />}
      </AnimatePresence>
      <Dialog
        open={mobile}
        onClose={() => setMobile(false)}
        label="Mobile navigation"
        className="mobile-menu"
        side="left"
      >
        <div className="dialog-heading">
          <span className="drawer-logo">GEMORA</span>
          <button
            className="icon-button"
            aria-label="Close menu"
            onClick={() => setMobile(false)}
          >
            <X size={22} />
          </button>
        </div>
        <nav>
          {[
            ['Home', '/'],
            ['Shop all', '/shop'],
            ['Rings', '/shop?category=Rings'],
            ['Necklaces', '/shop?category=Necklaces'],
            ['Earrings', '/shop?category=Earrings'],
            ['Bracelets', '/shop?category=Bracelets'],
            ['Collections', '/collections'],
            ['Gifting', '/gifting'],
            ['Customization Studio', '/studio'],
            ['Our Story', '/story'],
            ['Journal', '/journal'],
            ['Wishlist', '/wishlist'],
            ['Compare pieces', '/compare'],
            ['Account', '/account'],
          ].map(([label, to]) => (
            <Link key={label} to={to} onClick={() => setMobile(false)}>
              {label}
              <ArrowRight size={16} />
            </Link>
          ))}
        </nav>
        <p className="mobile-menu-note">
          A fictional boutique. A real sense of beauty.
        </p>
      </Dialog>
    </header>
  )
}
const footerGroups = [
  {
    title: 'SHOP',
    links: [
      ['Shop all', '/shop'],
      ['Rings', '/shop?category=Rings'],
      ['Necklaces', '/shop?category=Necklaces'],
      ['Earrings', '/shop?category=Earrings'],
      ['Bracelets', '/shop?category=Bracelets'],
      ['Gift collection', '/gifting'],
    ],
  },
  {
    title: 'THE GEMORA WORLD',
    links: [
      ['Collections', '/collections'],
      ['Our story', '/story'],
      ['Customization studio', '/studio'],
      ['The journal', '/journal'],
      ['Your wishlist', '/wishlist'],
      ['Compare pieces', '/compare'],
    ],
  },
  {
    title: 'CUSTOMER CARE',
    links: [
      ['Contact', '/contact'],
      ['Questions & answers', '/faq'],
      ['Shipping information', '/shipping'],
      ['Returns', '/returns'],
      ['Jewelry care', '/care'],
      ['Size guide', '/size-guide'],
    ],
  },
]
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <BrandMark className="footer-monogram" />
          <p>
            Jewelry that tells your story.
            <br />
            For the moments that stay with you.
          </p>
          <span className="footer-demo">
            A fictional fine jewelry boutique.
          </span>
          <div className="footer-social">
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram, demo destination"
              title="Demo destination; replace with your brand profile"
            >
              Instagram <ArrowRight size={12} />
            </a>
            <a
              href="https://www.pinterest.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Pinterest, demo destination"
              title="Demo destination; replace with your brand profile"
            >
              Pinterest <ArrowRight size={12} />
            </a>
          </div>
        </div>
        {footerGroups.map((group) => (
          <div className="footer-group" key={group.title}>
            <h2>{group.title}</h2>
            {group.links.map(([label, to]) => (
              <Link key={label} to={to}>
                {label}
              </Link>
            ))}
          </div>
        ))}
      </div>
      <Link
        to="/"
        className="footer-signature"
        aria-label="Return to GEMORA homepage"
      >
        GEMORA
      </Link>
      <div className="footer-bottom">
        <span>2026 GEMORA / Frontend demonstration</span>
        <span>Designed by PixelCoderStudio at Megamart.</span>
        <span>USD / ENGLISH</span>
      </div>
    </footer>
  )
}
export default function Layout({ children }) {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <Footer />
      <CartDrawer />
      <SearchOverlay />
      <QuickViewModal />
      <GiftFinder />
      <ToastNotification />
      <BackToTop />
    </>
  )
}
