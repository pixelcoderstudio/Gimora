import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import AxeBuilder from '@axe-core/playwright'

const base = process.env.BASE_URL || 'http://127.0.0.1:5173'
const browser = await chromium.launch({
  headless: true,
  args: ['--no-sandbox'],
})
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  reducedMotion: 'reduce',
})
const page = await context.newPage()
const failures = []
let audited = 0
const audit = async (name) => {
  await page.waitForTimeout(800)
  const result = await new AxeBuilder({ page }).analyze()
  audited++
  if (result.violations.length)
    failures.push({
      name,
      violations: result.violations.map((v) => ({
        rule: v.id,
        impact: v.impact,
        targets: v.nodes.map((node) => node.target),
      })),
    })
}
try {
  for (const route of [
    '/',
    '/shop',
    '/collections',
    '/collections/golden-edit',
    '/product/celeste-diamond-ring',
    '/studio',
    '/gifting',
    '/story',
    '/wishlist',
    '/compare',
    '/bag',
    '/account',
    '/journal',
    '/journal/the-beauty-of-a-jewelry-wardrobe',
    '/contact',
    '/faq',
    '/shipping',
    '/returns',
    '/care',
    '/size-guide',
  ]) {
    await page.goto(`${base}${route}`)
    await audit(route)
  }
  await page.goto(`${base}/shop`)
  await page.getByRole('button', { name: 'Filters', exact: true }).click()
  await audit('Filter drawer')
  await page.keyboard.press('Escape')
  await page
    .getByRole('dialog', { name: 'Product filters' })
    .waitFor({ state: 'detached' })
  await page.locator('.product-card').first().hover()
  await page
    .locator('.product-card')
    .first()
    .getByRole('button', { name: 'Quick view' })
    .click()
  const quick = page.getByRole('dialog', {
    name: 'Quick view Celeste Diamond Ring',
  })
  await audit('Product quick view')
  await quick.getByRole('button', { name: 'Find your fit' }).click()
  const size = page.getByRole('dialog', { name: 'Ring size guide' })
  await audit('Ring size guide')
  await size.getByLabel('Finger circumference (mm)').fill('54.4')
  await size.getByRole('button', { name: 'Find size', exact: true }).click()
  await audit('Ring size result')
  await size.getByRole('button', { name: 'Use size 7' }).click()
  await size.waitFor({ state: 'detached' })
  await quick.getByRole('button', { name: /Add to bag/ }).click()
  const drawer = page.getByRole('dialog', { name: 'Shopping bag' })
  await audit('Shopping bag drawer')
  await drawer.getByRole('link', { name: 'View shopping bag' }).click()
  await page.waitForURL('**/bag')
  await audit('Populated bag')
  await page.getByLabel('Make it a gift').check()
  await page
    .getByLabel('Personal message', { exact: false })
    .fill('A little something, just for you.')
  await audit('Gift options and note preview')
  await page.getByRole('link', { name: 'Continue to demo checkout' }).click()
  await page.waitForURL('**/checkout')
  await audit('Checkout details')
  await page.getByRole('button', { name: 'Continue to shipping' }).click()
  await audit('Checkout validation')
  await page.getByLabel('Full name').fill('Alex Morgan')
  await page.getByLabel('Email address').fill('alex@example.com')
  await page.getByLabel('Phone number').fill('1234567890')
  await page.getByRole('button', { name: 'Continue to shipping' }).click()
  await audit('Checkout address')
  for (const [label, value] of [
    ['Country', 'United States'],
    ['Street address', '10 Pearl Street'],
    ['City', 'New York'],
    ['Postal code', '10001'],
  ])
    await page.getByLabel(label, { exact: true }).fill(value)
  await page.getByRole('button', { name: 'Continue to delivery' }).click()
  await audit('Checkout delivery')
  await page.getByRole('button', { name: 'Review your selection' }).click()
  await audit('Checkout review')
  await page.getByRole('button', { name: 'Complete demo checkout' }).click()
  await audit('Checkout confirmation')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`${base}/`)
  await audit('Mobile home')
  await page.getByRole('button', { name: 'Open menu' }).click()
  await audit('Mobile navigation')
  await page.keyboard.press('Escape')
  await page
    .getByRole('dialog', { name: 'Mobile navigation' })
    .waitFor({ state: 'detached' })
  await page.getByRole('button', { name: 'Search', exact: true }).click()
  await audit('Mobile search')
  await page.keyboard.press('Escape')
  await page
    .getByRole('dialog', { name: 'Search jewelry' })
    .waitFor({ state: 'detached' })
  await page.goto(`${base}/gifting`)
  await page.getByRole('button', { name: 'Find their perfect gift' }).click()
  const finder = page.getByRole('dialog', { name: 'Gift finder' })
  await audit('Gift finder occasion')
  await finder.getByRole('button', { name: /A birthday/ }).click()
  await finder.getByRole('button', { name: 'Continue', exact: true }).click()
  await audit('Gift finder style')
  await finder.getByRole('button', { name: /Quiet & minimal/ }).click()
  await finder.getByRole('button', { name: 'Continue', exact: true }).click()
  await audit('Gift finder budget')
  await finder.getByRole('button', { name: /Up to \$100/ }).click()
  await finder.getByRole('button', { name: 'Reveal my edit' }).click()
  await audit('Gift recommendations')
  await page.keyboard.press('Escape')
  await finder.waitFor({ state: 'detached' })
  await page.goto(
    `${base}/compare?pieces=celeste-diamond-ring~white,lumiere-diamond-necklace~yellow,solstice-gold-hoops~yellow`
  )
  await audit('Mobile comparison table')
  await page.setViewportSize({ width: 1440, height: 900 })
  await audit('Desktop comparison table')
  await page.getByLabel('Show differences only', { exact: true }).check()
  await audit('Comparison differences')
  await page
    .getByRole('button', { name: 'Remove Solstice Gold Hoops from comparison' })
    .click()
  await page.getByRole('button', { name: 'Add a piece', exact: true }).click()
  const picker = page.getByRole('dialog', { name: 'Add a piece to compare' })
  await audit('Comparison picker')
  await picker.getByLabel('Search pieces to compare').fill('no-matching-sample')
  await audit('Empty comparison search')
  await page.keyboard.press('Escape')
  await picker.waitFor({ state: 'detached' })
  await page.goto(`${base}/product/celeste-diamond-ring`)
  await page.getByRole('button', { name: 'Find your fit', exact: true }).click()
  await size
    .getByRole('combobox', { name: 'Measurement method', exact: true })
    .selectOption('diameter')
  await size
    .getByLabel('Inside ring diameter (mm)', { exact: true })
    .fill('17.3')
  await size.getByRole('button', { name: 'Find size', exact: true }).click()
  await audit('Ring diameter calculation')
  await size.getByLabel('Remember my guide size in this browser').check()
  await size.getByRole('button', { name: 'Use size 7', exact: true }).click()
  await size.waitFor({ state: 'detached' })
  await page.goto(`${base}/product/lumiere-diamond-necklace`)
  await page.getByRole('button', { name: 'Length guide', exact: true }).click()
  const necklace = page.getByRole('dialog', { name: 'Necklace length guide' })
  await audit('Necklace length illustration')
  await necklace.getByRole('button', { name: /20 in/ }).click()
  await audit('Long necklace selection')
  await page.keyboard.press('Escape')
  await necklace.waitFor({ state: 'detached' })
  await page.goto(`${base}/product/eternity-tennis-bracelet`)
  await page.getByRole('button', { name: 'Find your fit', exact: true }).click()
  const bracelet = page.getByRole('dialog', { name: 'Bracelet size guide' })
  await audit('Bracelet fitting guide')
  await bracelet
    .getByLabel('Wrist circumference (cm)', { exact: true })
    .fill('30')
  await bracelet.getByRole('button', { name: 'Find size', exact: true }).click()
  await audit('Bracelet range validation')
  await bracelet
    .getByLabel('Wrist circumference (cm)', { exact: true })
    .fill('17')
  await bracelet.getByRole('button', { name: 'Find size', exact: true }).click()
  await audit('Bracelet recommendation')
  await page.keyboard.press('Escape')
  await bracelet.waitFor({ state: 'detached' })
  await page.goto(`${base}/account`)
  await page.getByRole('button', { name: 'Preferences', exact: true }).click()
  await audit('Saved fitting preferences')
  assert.deepEqual(failures, [])
  console.log(
    `Axe found no violations in ${audited} audited pages and interaction states. Manual accessibility testing is still recommended.`
  )
} finally {
  await browser.close()
}
