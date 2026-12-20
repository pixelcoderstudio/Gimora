import assert from 'node:assert/strict'
import { products, productById } from '../src/data/products.js'
import {
  configuredPrice,
  couponDiscount,
  defaultOptions,
  deliveryPrice,
  giftPrice,
  makeLine,
  mergeLine,
  money,
  normalizeOptions,
} from '../src/utils/commerce.js'
import {
  filterProducts,
  matchesSearch,
  readFilters,
} from '../src/utils/catalog.js'
import {
  validBag,
  validGift,
  validIds,
  validOrders,
  validProfile,
} from '../src/utils/storage.js'
import { recommendGifts } from '../src/data/gifting.js'
import { validateCheckout } from '../src/utils/validation.js'
import {
  comparisonRows,
  decodeComparison,
  encodeComparison,
  validateComparison,
} from '../src/utils/comparison.js'
import {
  recommendBracelet,
  recommendRing,
  validateFit,
} from '../src/data/sizing.js'

const ring = productById('celeste-diamond-ring')
assert.equal(configuredPrice(ring, { metal: 'White Gold' }), 705)
assert.equal(
  configuredPrice(ring, {
    ...defaultOptions(ring, true),
    metal: 'Rose Gold',
    finish: 'Brushed',
  }),
  800
)
assert.equal(couponDiscount('GEMORA10', 185), 18.5)
assert.equal(money(18.5), '$18.50')
assert.equal(couponDiscount('WELCOME25', 12), 12)
assert.equal(deliveryPrice('Standard', 249), 8)
assert.equal(deliveryPrice('Standard', 250), 0)
assert.equal(giftPrice({ wrap: true, packaging: 'Deluxe' }), 20)
assert.equal(normalizeOptions(ring, { metal: 'Invalid', size: '99' }).size, '7')
const line = makeLine(ring, { size: '8' }, 2)
assert.equal(mergeLine([line], line)[0].quantity, 4)
assert.equal(mergeLine([{ ...line, quantity: 9 }], line)[0].quantity, 9)
assert.deepEqual(validBag(null), [])
assert.deepEqual(validIds({}), [])
assert.deepEqual(validOrders([null, {}, { total: 'wrong' }]), [])
assert.equal(
  validBag([{ productId: ring.id, options: {}, quantity: 2, price: -100 }])[0]
    .price,
  680
)
assert.equal(validBag([{ productId: products[41].id, quantity: 1 }]).length, 0)
assert.equal(validBag([{ productId: ring.id, quantity: -2 }]).length, 0)
assert.equal(validGift({ message: 'x'.repeat(300) }).message.length, 180)
assert.equal(validProfile({ name: null }).name, '')
assert.ok(matchesSearch(ring, 'diamond gold'))
const filtered = filterProducts(
  products,
  readFilters(
    new URLSearchParams(
      'category=Diamond%20Rings&max=800&material=14k%20Gold&color=Rose%20Gold'
    )
  )
)
assert.equal(filtered.length, 2)
for (const budget of ['100', '250', '750', 'all']) {
  for (const style of ['Minimal', 'Sparkling', 'Pearl', 'Statement']) {
    const choices = recommendGifts(products, {
      occasion: 'Wedding',
      budget,
      style,
    })
    assert.ok(choices.length)
    assert.ok(
      choices.every(
        ({ product }) =>
          product.available &&
          (budget === 'all' || product.price <= Number(budget))
      )
    )
  }
}
assert.equal(
  Object.keys(validateCheckout({ name: '  ', email: 'bad', phone: 'abc' }, 0))
    .length,
  3
)
assert.deepEqual(
  validateCheckout(
    {
      name: 'Alex Morgan',
      email: 'alex@example.com',
      phone: '+1 555 010 2030',
      country: 'USA',
      city: 'New York',
      address: '10 Pearl Street',
      postal: '10001',
    },
    3
  ),
  {}
)
assert.equal(recommendRing('54.4').size, '7')
assert.equal(recommendRing('17.3', 'mm', 'diameter').size, '7')
assert.equal(recommendRing('2.142', 'in').size, '7')
assert.ok(recommendRing('').error)
assert.ok(recommendRing('NaN').error)
assert.ok(recommendRing('100').error)
assert.ok(recommendRing('-1').error)
assert.equal(recommendBracelet('17', 'cm', 'comfortable').size, 'Medium')
assert.equal(recommendBracelet('17', 'cm', 'relaxed').size, 'Large')
assert.equal(recommendBracelet('6.693', 'in', 'relaxed').size, 'Large')
assert.ok(recommendBracelet('19', 'cm', 'relaxed').error)
assert.ok(recommendBracelet('5').error)
assert.deepEqual(
  validateFit({ Rings: '99', Necklaces: '20 in', Bracelets: null }),
  { Rings: '', Necklaces: '20 in', Bracelets: '' }
)
const compare = validateComparison([
  { id: ring.id, metal: 'White Gold' },
  { id: products[1].id, metal: 'Rose Gold' },
  { id: ring.id },
  { id: products[2].id },
  { id: products[3].id },
])
assert.equal(compare.length, 3)
assert.equal(compare[1].metal, 'Yellow Gold')
assert.deepEqual(validateComparison([null, {}, { id: 'missing' }]), [])
assert.deepEqual(decodeComparison(encodeComparison(compare)), compare)
assert.deepEqual(decodeComparison('missing~yellow'), [])
assert.equal(
  comparisonRows(compare).find((row) => row.key === 'price').values[0],
  '$705'
)
assert.equal(
  comparisonRows(compare).find((row) => row.key === 'availability').different,
  false
)
assert.equal(
  comparisonRows(compare).find((row) => row.key === 'metal').different,
  true
)
console.log(
  'Commerce, rounding, storage recovery, filters, gift matching, comparison, and sizing rules passed.'
)
