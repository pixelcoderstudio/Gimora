import { productById } from '../data/products.js'
import { configuredPrice, money } from './commerce.js'
import { braceletSizes, necklaceLengths, ringSizes } from '../data/variants.js'

export const comparisonLimit = 3
const finishKeys = {
  yellow: 'Yellow Gold',
  white: 'White Gold',
  rose: 'Rose Gold',
}

export function validateComparison(value) {
  if (!Array.isArray(value)) return []
  const result = []
  for (const entry of value) {
    const product = productById(entry?.id)
    if (!product || result.some((item) => item.id === product.id)) continue
    result.push({
      id: product.id,
      metal: product.colors.includes(entry.metal)
        ? entry.metal
        : product.colors[0],
    })
    if (result.length === comparisonLimit) break
  }
  return result
}

export function encodeComparison(entries) {
  return validateComparison(entries)
    .map((entry) => {
      const finish =
        Object.keys(finishKeys).find(
          (key) => finishKeys[key] === entry.metal
        ) || 'yellow'
      return `${entry.id}~${finish}`
    })
    .join(',')
}

export function decodeComparison(value) {
  if (typeof value !== 'string') return []
  return validateComparison(
    value
      .split(',')
      .slice(0, 20)
      .map((piece) => {
        const [id, finish] = piece.split('~')
        return { id, metal: finishKeys[finish] }
      })
  )
}

export function comparisonRows(entries) {
  const pieces = validateComparison(entries).map((entry) => ({
    ...entry,
    product: productById(entry.id),
  }))
  const rows = [
    {
      key: 'price',
      label: 'Sample price',
      value: ({ product, metal }) => money(configuredPrice(product, { metal })),
    },
    {
      key: 'category',
      label: 'Jewelry type',
      value: ({ product }) => product.category,
    },
    {
      key: 'material',
      label: 'Material',
      value: ({ product }) => product.material,
    },
    { key: 'metal', label: 'Selected finish', value: ({ metal }) => metal },
    {
      key: 'stone',
      label: 'Stone detail',
      value: ({ product }) =>
        product.stone === 'None' ? 'No stone' : product.stone,
    },
    {
      key: 'sizes',
      label: 'Size options',
      value: ({ product }) =>
        product.group === 'Rings'
          ? `US ${ringSizes.join(', ')}`
          : product.group === 'Necklaces'
            ? necklaceLengths.join(', ')
            : product.group === 'Bracelets'
              ? braceletSizes.join(', ')
              : 'One size',
    },
    {
      key: 'customization',
      label: 'Studio options',
      value: ({ product }) =>
        ['Rings', 'Necklaces', 'Bracelets'].includes(product.group)
          ? 'Available in the studio'
          : 'Standard selection',
    },
    {
      key: 'availability',
      label: 'Demo availability',
      value: ({ product }) =>
        product.available ? 'Available to explore' : 'Currently unavailable',
    },
  ]
  return rows.map((row) => {
    const values = pieces.map(row.value)
    return {
      key: row.key,
      label: row.label,
      values,
      different: new Set(values).size > 1,
    }
  })
}
