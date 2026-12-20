import { productById } from '../data/products.js'
import { makeLine, mergeLine } from './commerce.js'

export const validIds = (value) =>
  Array.isArray(value)
    ? [
        ...new Set(
          value.filter((id) => typeof id === 'string' && productById(id))
        ),
      ].slice(0, 100)
    : []
export const validBag = (value) =>
  !Array.isArray(value)
    ? []
    : value.reduce((items, entry) => {
        const product = productById(entry?.productId)
        if (
          !product?.available ||
          !Number.isFinite(Number(entry?.quantity)) ||
          Number(entry.quantity) <= 0
        )
          return items
        return mergeLine(
          items,
          makeLine(product, entry.options || {}, entry.quantity)
        )
      }, [])
export const emptyGift = { wrap: false, packaging: 'Signature', message: '' }
export const validGift = (value) => ({
  wrap: value?.wrap === true,
  packaging: value?.packaging === 'Deluxe' ? 'Deluxe' : 'Signature',
  message:
    typeof value?.message === 'string' ? value.message.slice(0, 180) : '',
})
export const emptyProfile = {
  name: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  country: '',
  postal: '',
  updates: false,
}
export const validProfile = (value) =>
  Object.fromEntries(
    Object.keys(emptyProfile).map((key) => [
      key,
      key === 'updates'
        ? value?.updates === true
        : typeof value?.[key] === 'string'
          ? value[key].slice(0, 250)
          : '',
    ])
  )
export const validOrders = (value) =>
  Array.isArray(value)
    ? value
        .filter(
          (order) =>
            typeof order?.reference === 'string' &&
            Number.isFinite(order.total) &&
            Array.isArray(order.items) &&
            order.items.every(
              (item) =>
                typeof item?.name === 'string' &&
                Number.isFinite(item.price) &&
                Number.isFinite(item.quantity)
            )
        )
        .slice(0, 100)
        .map((order) => ({
          ...order,
          gift: validGift(order.gift),
          items: order.items.map((item) => ({
            ...item,
            options:
              item.options && typeof item.options === 'object'
                ? item.options
                : {},
          })),
        }))
    : []
export const validCoupon = (value) =>
  ['GEMORA10', 'WELCOME25'].includes(value) ? value : ''
