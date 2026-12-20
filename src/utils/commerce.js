import {
  adjustmentFor,
  braceletSizes,
  designOptions,
  finishOptions,
  metals,
  necklaceLengths,
  pendantOptions,
  ringSizes,
  stoneOptions,
} from '../data/variants.js'

export const roundMoney = (amount) =>
  Math.round((Number(amount) + Number.EPSILON) * 100) / 100
export const money = (amount) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: Number.isInteger(roundMoney(amount)) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(roundMoney(amount))
export const couponDiscount = (code, subtotal) =>
  roundMoney(
    code === 'GEMORA10'
      ? subtotal * 0.1
      : code === 'WELCOME25'
        ? Math.min(25, subtotal)
        : 0
  )
export const giftPrice = (gift) =>
  gift.wrap ? (gift.packaging === 'Deluxe' ? 20 : 12) : 0
export const deliveryPrice = (delivery, subtotal) =>
  delivery === 'Express' ? 22 : subtotal >= 250 ? 0 : 8
export const clampQuantity = (quantity) =>
  Math.min(9, Math.max(1, Math.floor(Number(quantity) || 1)))

export function defaultOptions(product, customized = false) {
  return {
    metal: product.colors[0],
    ...(product.group === 'Rings' ? { size: '7' } : {}),
    ...(product.group === 'Necklaces' ? { length: '18 in' } : {}),
    ...(product.group === 'Bracelets' ? { size: 'Medium' } : {}),
    ...(customized
      ? {
          customized: 'Yes',
          ...(product.group === 'Rings'
            ? { stone: 'Diamond', finish: 'Polished' }
            : product.group === 'Necklaces'
              ? { pendant: 'Classic' }
              : { design: 'Classic' }),
        }
      : {}),
  }
}

export function normalizeOptions(product, input = {}) {
  const base = defaultOptions(product, input?.customized === 'Yes')
  const pick = (value, allowed, fallback) =>
    allowed.includes(value) ? value : fallback
  base.metal = pick(input?.metal, product.colors, base.metal)
  if (product.group === 'Rings')
    base.size = pick(input?.size, ringSizes, base.size)
  if (product.group === 'Necklaces')
    base.length = pick(input?.length, necklaceLengths, base.length)
  if (product.group === 'Bracelets')
    base.size = pick(input?.size, braceletSizes, base.size)
  if (base.customized) {
    if (product.group === 'Rings') {
      base.stone = pick(
        input?.stone,
        stoneOptions.map((o) => o.name),
        base.stone
      )
      base.finish = pick(
        input?.finish,
        finishOptions.map((o) => o.name),
        base.finish
      )
    } else if (product.group === 'Necklaces')
      base.pendant = pick(
        input?.pendant,
        pendantOptions.map((o) => o.name),
        base.pendant
      )
    else
      base.design = pick(
        input?.design,
        designOptions.map((o) => o.name),
        base.design
      )
  }
  return base
}

export function configuredPrice(product, input = {}) {
  const options = normalizeOptions(product, input)
  let price = product.price + adjustmentFor(metals, options.metal)
  if (options.customized) {
    if (product.group === 'Rings')
      price +=
        adjustmentFor(stoneOptions, options.stone) +
        adjustmentFor(finishOptions, options.finish)
    else if (product.group === 'Necklaces')
      price +=
        adjustmentFor(pendantOptions, options.pendant) +
        (options.length === '20 in' ? 20 : 0)
    else price += adjustmentFor(designOptions, options.design)
  }
  return roundMoney(price)
}

export function makeLine(product, input, quantity) {
  const options = normalizeOptions(product, input)
  return {
    lineId: `${product.id}:${JSON.stringify(options)}`,
    productId: product.id,
    name: product.name,
    image: product.image,
    price: configuredPrice(product, options),
    quantity: clampQuantity(quantity),
    options,
  }
}

export function mergeLine(items, line) {
  const existing = items.find((item) => item.lineId === line.lineId)
  return existing
    ? items.map((item) =>
        item.lineId === line.lineId
          ? { ...line, quantity: clampQuantity(item.quantity + line.quantity) }
          : item
      )
    : [...items, line]
}
