import { useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { motion, MotionConfig } from 'framer-motion'
import { StoreProvider } from './context/StoreContext'
import Layout from './layouts/StoreLayout'
import { EmptyState } from './components/ShopComponents'
import Home from './pages/Home'
import {
  CollectionDetail,
  CollectionsIndex,
  ProductDetail,
  Shop,
  Studio,
} from './pages/Catalog'
import { Account, Bag, Checkout, Gifting, Wishlist } from './pages/Shopping'
import {
  ArticleDetail,
  Contact,
  FAQ,
  InfoPage,
  Journal,
  Story,
} from './pages/Editorial'
import { products } from './data/products'
import { collections } from './data/collections'
import { articles } from './data/articles'
import Compare from './pages/Compare'
import useBrowsingMemory from './hooks/useBrowsingMemory'

function PageRoutes() {
  const location = useLocation()
  useBrowsingMemory(location)
  useEffect(() => {
    const parts = location.pathname.split('/').filter(Boolean)
    const labels = {
      shop: 'Shop Jewelry',
      collections: 'Collections',
      studio: 'Customization Studio',
      gifting: 'The Art of Gifting',
      story: 'Our Story',
      wishlist: 'Wishlist',
      bag: 'Shopping Bag',
      checkout: 'Demo Checkout',
      account: 'Demo Account',
      journal: 'Journal',
      contact: 'Contact',
      faq: 'Frequently Asked Questions',
      shipping: 'Shipping',
      returns: 'Returns',
      care: 'Jewelry Care',
      'size-guide': 'Size Guide',
      compare: 'Compare Your Favorites',
    }
    let title = labels[parts[0]] || 'Jewelry That Tells Your Story'
    if (parts[0] === 'product')
      title = products.find((item) => item.id === parts[1])?.name || 'Jewelry'
    if (parts[0] === 'collections' && parts[1])
      title =
        collections.find((item) => item.slug === parts[1])?.name ||
        'Collections'
    const currentArticle =
      parts[0] === 'journal' && parts[1]
        ? articles.find((item) => item.slug === parts[1])
        : null
    if (parts[0] === 'journal' && parts[1])
      title = currentArticle?.title || 'Journal'
    document.title = `${title} | GEMORA`
    const meta = document.querySelector('meta[name="description"]')
    meta?.setAttribute(
      'content',
      currentArticle
        ? `${currentArticle.excerpt} From the GEMORA demonstration journal.`
        : `${title}. Discover the fictional world of GEMORA, a refined fine jewelry storefront and frontend demonstration.`
    )
    document
      .querySelector('meta[property="og:title"]')
      ?.setAttribute('content', `${title} | GEMORA`)
    document
      .querySelector('meta[property="og:description"]')
      ?.setAttribute('content', meta?.getAttribute('content') || '')
    document
      .querySelector('meta[property="og:image"]')
      ?.setAttribute(
        'content',
        new URL(
          currentArticle?.image || '/images/campaign-muse.jpg',
          window.location.origin
        ).href
      )
  }, [location.pathname])
  return (
    <Layout>
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.22 }}
      >
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/collections" element={<CollectionsIndex />} />
          <Route path="/collections/:slug" element={<CollectionDetail />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/studio" element={<Studio />} />
          <Route path="/gifting" element={<Gifting />} />
          <Route path="/story" element={<Story />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/bag" element={<Bag />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/account" element={<Account />} />
          <Route path="/journal" element={<Journal />} />
          <Route path="/journal/:slug" element={<ArticleDetail />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/shipping" element={<InfoPage page="shipping" />} />
          <Route path="/returns" element={<InfoPage page="returns" />} />
          <Route path="/care" element={<InfoPage page="care" />} />
          <Route path="/size-guide" element={<InfoPage page="size-guide" />} />
          <Route
            path="*"
            element={
              <EmptyState
                title="This page is not here."
                text="Let us help you find something beautiful."
              />
            }
          />
        </Routes>
      </motion.div>
    </Layout>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <StoreProvider>
          <PageRoutes />
        </StoreProvider>
      </BrowserRouter>
    </MotionConfig>
  )
}
