import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { useNavigate } from 'react-router-dom'
import { productById } from '../data/products'
import { emptyFit, validateFit } from '../data/sizing'
import { comparisonLimit, validateComparison } from '../utils/comparison'
import {
  clampQuantity,
  couponDiscount,
  deliveryPrice,
  giftPrice,
  makeLine,
  mergeLine,
  roundMoney,
} from '../utils/commerce'
import {
  emptyGift,
  emptyProfile,
  validBag,
  validCoupon,
  validGift,
  validIds,
  validOrders,
  validProfile,
} from '../utils/storage'

const StoreContext = createContext(null)
export const useStore = () => useContext(StoreContext)

export function StoreProvider({ children }) {
  const navigate = useNavigate()
  const [wishlist, setWishlist] = useLocalStorage('wishlist', [], validIds)
  const [comparison, setComparison] = useLocalStorage(
    'comparison',
    [],
    validateComparison
  )
  const [fitPreferences, setFitPreferences] = useLocalStorage(
    'fitPreferences',
    emptyFit,
    validateFit
  )
  const [bag, setBag] = useLocalStorage('bag', [], validBag)
  const [gift, setGift] = useLocalStorage('gift', emptyGift, validGift)
  const [coupon, setCoupon] = useLocalStorage('coupon', '', validCoupon)
  const [orders, setOrders] = useLocalStorage('orders', [], validOrders)
  const [recentlyViewed, setRecentlyViewed] = useLocalStorage(
    'recentlyViewed',
    [],
    validIds
  )
  const [profile, setProfile] = useLocalStorage(
    'profile',
    emptyProfile,
    validProfile
  )
  const [toast, setToast] = useState(null)
  const [cartOpen, setCartOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [quickView, setQuickView] = useState(null)
  const [giftFinderOpen, setGiftFinderOpen] = useState(false)
  const toastTimer = useRef(null)
  const orderLock = useRef(false)
  useEffect(() => () => clearTimeout(toastTimer.current), [])

  const notify = useCallback((message, sub = '', action = null) => {
    clearTimeout(toastTimer.current)
    setToast({ message, sub, action })
    toastTimer.current = setTimeout(() => setToast(null), action ? 6500 : 3500)
  }, [])
  const toggleWishlist = useCallback(
    (id) => {
      if (!productById(id)) return
      setWishlist((items) =>
        items.includes(id)
          ? items.filter((item) => item !== id)
          : [...items, id]
      )
    },
    [setWishlist]
  )
  const clearWishlist = () => {
    setWishlist([])
    notify('Your wishlist is cleared')
  }
  const toggleComparison = (product, metal = product.colors[0]) => {
    const selected = comparison.some((entry) => entry.id === product.id)
    if (!selected && comparison.length >= comparisonLimit) {
      notify(
        'Your comparison is full',
        'Keep up to three pieces. Remove one to make room for another.'
      )
      return false
    }
    setComparison((entries) =>
      selected
        ? entries.filter((entry) => entry.id !== product.id)
        : validateComparison([...entries, { id: product.id, metal }])
    )
    notify(
      selected ? 'Removed from comparison' : 'Added to your comparison',
      product.name,
      selected
        ? null
        : {
            label: 'View edit',
            onClick: () => {
              setToast(null)
              navigate('/compare')
            },
          }
    )
    return true
  }
  const removeComparison = (id) =>
    setComparison((entries) => entries.filter((entry) => entry.id !== id))
  const setCompareMetal = (id, metal) =>
    setComparison((entries) =>
      validateComparison(
        entries.map((entry) => (entry.id === id ? { ...entry, metal } : entry))
      )
    )
  const replaceComparison = useCallback(
    (entries) => setComparison(validateComparison(entries)),
    [setComparison]
  )
  const setFitPreference = (group, value) =>
    setFitPreferences((previous) =>
      validateFit({ ...previous, [group]: value })
    )
  const openQuickView = (
    product,
    options = {},
    lineId = null,
    quantity = 1
  ) => {
    setCartOpen(false)
    setSearchOpen(false)
    setGiftFinderOpen(false)
    setQuickView({ product, options, lineId, quantity })
  }
  const addItem = (product, options = {}, quantity = 1) => {
    if (!product?.available) {
      notify('This piece is unavailable in the demo')
      return false
    }
    const line = makeLine(product, options, quantity)
    if (bag.find((item) => item.lineId === line.lineId)?.quantity >= 9) {
      notify(
        'This selection is already at the demo limit',
        'A maximum of nine of each configuration can be added.'
      )
      return false
    }
    setBag((items) => mergeLine(items, line))
    orderLock.current = false
    setQuickView(null)
    setCartOpen(true)
    notify('Added to your shopping bag', product.name)
    return true
  }
  const editItem = (lineId, product, options, quantity) => {
    if (!product?.available) return false
    const line = makeLine(product, options, quantity)
    setBag((items) =>
      mergeLine(
        items.filter((item) => item.lineId !== lineId),
        line
      )
    )
    setQuickView(null)
    setCartOpen(true)
    notify('Your selection has been updated')
    return true
  }
  const updateQuantity = (lineId, quantity) =>
    setBag((items) =>
      items.map((item) =>
        item.lineId === lineId
          ? { ...item, quantity: clampQuantity(quantity) }
          : item
      )
    )
  const removeItem = (lineId) => {
    const removed = bag.find((item) => item.lineId === lineId)
    setBag((items) => items.filter((item) => item.lineId !== lineId))
    if (removed)
      notify('Removed from your bag', removed.name, {
        label: 'Undo',
        onClick: () => {
          setBag((items) => mergeLine(items, removed))
          setToast(null)
        },
      })
  }
  const applyCoupon = (value) => {
    const code = value.trim().toUpperCase()
    if (validCoupon(code)) {
      setCoupon(code)
      notify(
        'Demo code applied',
        code === 'GEMORA10'
          ? '10% off your selection'
          : '$25 off your selection'
      )
      return true
    }
    notify('That demo code was not recognized', 'Try GEMORA10 or WELCOME25')
    return false
  }
  const trackView = useCallback(
    (id) => {
      if (productById(id))
        setRecentlyViewed((previous) =>
          previous[0] === id
            ? previous
            : [id, ...previous.filter((item) => item !== id)].slice(0, 8)
        )
    },
    [setRecentlyViewed]
  )
  const subtotal = useMemo(
    () =>
      roundMoney(
        bag.reduce((sum, item) => sum + item.price * item.quantity, 0)
      ),
    [bag]
  )
  const discount = couponDiscount(coupon, subtotal)
  const wrapping = bag.length ? giftPrice(gift) : 0
  const bagCount = bag.reduce((sum, item) => sum + item.quantity, 0)
  const freeShipProgress = Math.min(1, subtotal / 250)
  const placeDemoOrder = (details, delivery) => {
    if (!bag.length || orderLock.current) return null
    orderLock.current = true
    const shipping = deliveryPrice(delivery, subtotal)
    const order = {
      reference: `GM-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      date: new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
      items: bag,
      gift: { ...gift },
      coupon,
      subtotal,
      discount,
      wrapping,
      shipping,
      total: roundMoney(subtotal - discount + wrapping + shipping),
      delivery,
      details,
    }
    setOrders((previous) => [order, ...previous])
    setBag([])
    setCoupon('')
    setGift(emptyGift)
    return order
  }
  return (
    <StoreContext.Provider
      value={{
        wishlist,
        toggleWishlist,
        clearWishlist,
        comparison,
        toggleComparison,
        removeComparison,
        setCompareMetal,
        replaceComparison,
        fitPreferences,
        setFitPreference,
        bag,
        bagCount,
        addItem,
        editItem,
        updateQuantity,
        removeItem,
        gift,
        setGift,
        coupon,
        setCoupon,
        applyCoupon,
        subtotal,
        discount,
        wrapping,
        freeShipProgress,
        orders,
        profile,
        setProfile,
        placeDemoOrder,
        recentlyViewed,
        trackView,
        toast,
        setToast,
        notify,
        cartOpen,
        setCartOpen,
        searchOpen,
        setSearchOpen,
        quickView,
        setQuickView,
        openQuickView,
        giftFinderOpen,
        setGiftFinderOpen,
      }}
    >
      {children}
    </StoreContext.Provider>
  )
}
