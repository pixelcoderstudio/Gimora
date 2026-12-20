import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { expect } from '@playwright/test'
import { collections } from '../src/data/collections.js'
import { articles } from '../src/data/articles.js'
import { products } from '../src/data/products.js'

const base = process.env.BASE_URL || 'http://127.0.0.1:5173'
const browser = await chromium.launch({
  headless: true,
  args: ['--no-sandbox'],
})
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
})
const page = await context.newPage()
const errors = []
page.on('pageerror', (error) => errors.push(error.message))
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(message.text())
})
page.on('response', (response) => {
  if (response.status() >= 400 && response.url().startsWith(base))
    errors.push(`${response.status()} ${response.url()}`)
})
const goto = async (path) => {
  await page.goto(`${base}${path}`, { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(350)
}
const bag = () =>
  page.evaluate(() => JSON.parse(localStorage.getItem('gemora:bag') || '[]'))
const closeCart = async () => {
  await page
    .getByRole('dialog', { name: 'Shopping bag' })
    .getByRole('button', { name: 'Close shopping bag' })
    .click()
  await page
    .getByRole('dialog', { name: 'Shopping bag' })
    .waitFor({ state: 'detached' })
}

try {
  await goto('/')
  await expect(page.locator('h1')).toContainText('Jewelry That Tells')
  await page.getByRole('button', { name: 'Search', exact: true }).click()
  const search = page.getByRole('dialog', { name: 'Search jewelry' })
  await expect(search.locator('#global-search')).toBeFocused()
  await search.locator('#global-search').fill('diamond gold')
  await expect(search.locator('.search-results>a').first()).toBeVisible()
  await page.keyboard.press('Escape')
  await search.waitFor({ state: 'detached' })
  await expect(
    page.getByRole('button', { name: 'Search', exact: true })
  ).toBeFocused()

  await goto('/shop')
  await page.getByRole('button', { name: 'Filters', exact: true }).click()
  const filters = page.getByRole('dialog', { name: 'Product filters' })
  await filters
    .getByRole('combobox', { name: 'Category', exact: true })
    .selectOption('Diamond Rings')
  await filters.getByLabel('Maximum price').fill('800')
  await filters
    .getByRole('combobox', { name: 'Material', exact: true })
    .selectOption('14k Gold')
  await filters
    .getByRole('combobox', { name: 'Gold color', exact: true })
    .selectOption('Rose Gold')
  await filters
    .getByRole('combobox', { name: 'Stone type', exact: true })
    .selectOption('Diamond')
  await filters.getByRole('button', { name: /Show 2 pieces/ }).click()
  await filters.waitFor({ state: 'detached' })
  await expect(page.locator('.product-card')).toHaveCount(2)
  await page.reload()
  await page.waitForTimeout(350)
  await expect(page.locator('.product-card')).toHaveCount(2)
  await page
    .getByRole('button', { name: 'Remove filter Diamond Rings' })
    .click()
  assert.equal(new URL(page.url()).searchParams.get('max'), '800')
  assert.equal(new URL(page.url()).searchParams.get('color'), 'Rose Gold')
  await page.getByLabel('Sort products').selectOption('price-low')
  await page.getByRole('button', { name: 'List view' }).click()
  await expect(page.locator('.product-grid.list-view')).toBeVisible()
  await page.getByRole('button', { name: 'Clear all', exact: true }).click()
  await expect(page.locator('.product-card')).toHaveCount(46)

  await page
    .locator('.product-card')
    .first()
    .getByRole('button', { name: 'White Gold', exact: true })
    .click()
  await page.locator('.product-card').first().hover()
  await page
    .locator('.product-card')
    .first()
    .getByRole('button', { name: 'Quick view', exact: true })
    .click()
  const quick = page.getByRole('dialog', {
    name: 'Quick view Celeste Diamond Ring',
  })
  await expect(
    quick.getByRole('button', { name: 'White Gold' })
  ).toHaveAttribute('aria-pressed', 'true')
  await quick.getByRole('button', { name: /Add to bag/ }).click()
  await expect(quick.getByRole('alert')).toContainText('choose your ring size')
  await quick.getByRole('button', { name: 'Find your fit' }).click()
  const size = page.getByRole('dialog', { name: 'Ring size guide' })
  await size.getByLabel('Finger circumference (mm)').fill('54.4')
  await size.getByRole('button', { name: 'Find size', exact: true }).click()
  await expect(size.getByRole('status')).toContainText('US 7')
  assert.equal(
    (await bag()).length,
    0,
    'Nested size form must never submit the product form'
  )
  await size.getByRole('button', { name: 'Use size 7' }).click()
  await size.waitFor({ state: 'detached' })
  await expect(
    quick.getByRole('button', { name: '7', exact: true })
  ).toHaveAttribute('aria-pressed', 'true')
  for (let i = 0; i < 22; i++) {
    await page.keyboard.press('Tab')
    assert.equal(
      await page.evaluate(() =>
        document.activeElement.closest('dialog')?.getAttribute('aria-label')
      ),
      'Quick view Celeste Diamond Ring',
      'Focus must stay inside the modal'
    )
  }
  await quick.getByRole('button', { name: /Add to bag.*705/ }).click()
  const drawer = page.getByRole('dialog', { name: 'Shopping bag' })
  await expect(drawer).toBeVisible()
  await drawer.getByRole('button', { name: 'Edit', exact: true }).click()
  const edit = page.getByRole('dialog', { name: 'Edit Celeste Diamond Ring' })
  await edit.getByRole('button', { name: 'Rose Gold' }).click()
  await edit.getByRole('button', { name: '8', exact: true }).click()
  await edit.getByRole('button', { name: /Update selection/ }).click()
  await expect(drawer).toBeVisible()
  assert.equal((await bag())[0].price, 700)
  assert.equal((await bag())[0].options.size, '8')
  await drawer.getByRole('link', { name: /View shopping bag/ }).click()
  await page.waitForURL('**/bag')
  await page.waitForTimeout(400)
  await page.getByRole('button', { name: 'Increase quantity' }).click()
  await page.getByLabel('Make it a gift').check()
  await page.getByLabel('Gift packaging').selectOption('Deluxe')
  await page
    .getByLabel('Personal message', { exact: false })
    .fill('With love, always.')
  await page.locator('#coupon').fill('GEMORA10')
  await page.getByRole('button', { name: 'Apply', exact: true }).click()
  await expect(page.locator('.order-summary')).toContainText('$1,280')
  await page.getByRole('button', { name: 'Remove', exact: true }).click()
  await expect(page.locator('.bag-items')).toHaveCount(0)
  await page.getByRole('button', { name: 'Undo', exact: true }).click()
  await expect(page.locator('.bag-items .cart-item')).toHaveCount(1)
  await expect(page.locator('.order-summary')).toContainText('$1,280')

  await page.getByRole('link', { name: 'Continue to demo checkout' }).click()
  await page.waitForURL('**/checkout')
  await page.waitForTimeout(400)
  await page.getByRole('button', { name: 'Continue to shipping' }).click()
  await expect(page.getByText('Please enter your full name.')).toBeVisible()
  await page.getByLabel('Full name').fill('Alex Morgan')
  await page.getByLabel('Email address').fill('alex@example.com')
  await page.getByLabel('Phone number').fill('+1 555 010 2030')
  await page.getByRole('button', { name: 'Continue to shipping' }).click()
  for (const [label, value] of [
    ['Country', 'United States'],
    ['Street address', '10 Pearl Street'],
    ['City', 'New York'],
    ['Postal code', '10001'],
  ])
    await page.getByLabel(label, { exact: true }).fill(value)
  await page.getByRole('button', { name: 'Continue to delivery' }).click()
  await page.getByRole('radio', { name: /Express delivery/ }).check()
  await page.getByRole('button', { name: 'Review your selection' }).click()
  await expect(page.getByText(/Gift message: With love, always/)).toBeVisible()
  await expect(page.locator('.order-summary')).toContainText('$1,302')
  await page.getByRole('button', { name: 'Complete demo checkout' }).click()
  await expect(
    page.getByText('No payment was taken and no real order was placed.')
  ).toBeVisible()
  await expect(page.locator('.confirmation-summary')).toContainText('$1,302')
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download demo receipt' }).click()
  const download = await downloadPromise
  assert.ok(download.suggestedFilename().includes('-demo.txt'))
  await page.reload()
  await page.waitForTimeout(400)
  await expect(
    page.getByText('No payment was taken and no real order was placed.')
  ).toBeVisible()
  await page.getByRole('link', { name: 'View demo order history' }).click()
  await expect(page.locator('.account-order')).toHaveCount(1)

  await goto('/product/celeste-diamond-ring')
  await page
    .getByRole('button', { name: 'Add Celeste Diamond Ring to wishlist' })
    .click()
  const otherTab = await context.newPage()
  await otherTab.goto(`${base}/wishlist`)
  await expect(otherTab.locator('.product-card')).toHaveCount(1)
  await otherTab
    .locator('.product-card')
    .getByRole('button', { name: 'Remove Celeste Diamond Ring from wishlist' })
    .click()
  await expect(
    page.getByRole('button', { name: 'Add Celeste Diamond Ring to wishlist' })
  ).toBeVisible()
  await otherTab.close()
  await page
    .getByRole('button', { name: 'Add Celeste Diamond Ring to wishlist' })
    .click()
  await page.reload()
  await page.waitForTimeout(350)
  await expect(
    page.getByRole('button', {
      name: 'Remove Celeste Diamond Ring from wishlist',
    })
  ).toBeVisible()
  await page.locator('.gallery-main').hover()
  await page.waitForTimeout(800)
  assert.notEqual(
    await page
      .locator('.gallery-main img')
      .evaluate((img) => getComputedStyle(img).transform),
    'none'
  )
  await page.getByRole('button', { name: 'Open fullscreen image' }).click()
  const viewer = page.getByRole('dialog', {
    name: 'Celeste Diamond Ring image viewer',
  })
  await viewer.getByRole('button', { name: 'Zoom in' }).click()
  await expect(viewer.locator('.viewer-stage')).toHaveClass(/is-zoomed/)
  await page.keyboard.press('ArrowRight')
  await expect(viewer.getByText('Editorial inspiration / 2 of 2')).toBeVisible()
  await page.keyboard.press('Escape')
  await viewer.waitFor({ state: 'detached' })
  await expect(
    page.getByRole('button', { name: 'Open fullscreen image' })
  ).toBeFocused()

  await goto('/studio')
  await expect(page.locator('.studio-total')).toContainText('$760')
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  await page.getByRole('button', { name: 'Rose Gold' }).click()
  await page.getByLabel('Finish').selectOption('Brushed')
  await expect(page.locator('.studio-total')).toContainText('$800')
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  await page.getByLabel('Ring size', { exact: true }).selectOption('8')
  await page.getByRole('button', { name: 'Save this design' }).click()
  await page.reload()
  await page.waitForTimeout(350)
  await expect(page.locator('.studio-total')).toContainText('$800')
  await page.getByRole('button', { name: '04 Your creation' }).click()
  await expect(page.locator('.configuration')).toContainText('Rose Gold')
  await page
    .getByRole('button', { name: 'Add customized piece to bag' })
    .click()
  await expect(drawer).toBeVisible()
  assert.equal((await bag())[0].options.finish, 'Brushed')
  await closeCart()
  assert.equal(await page.evaluate(() => document.body.style.overflow), '')

  await goto('/gifting')
  await page.getByRole('button', { name: 'Find their perfect gift' }).click()
  const finder = page.getByRole('dialog', { name: 'Gift finder' })
  await expect(
    finder.getByRole('button', { name: 'Continue', exact: true })
  ).toBeDisabled()
  await finder.getByRole('button', { name: /A birthday/ }).click()
  await finder.getByRole('button', { name: 'Continue', exact: true }).click()
  await finder.getByRole('button', { name: /Quiet & minimal/ }).click()
  await finder.getByRole('button', { name: 'Continue', exact: true }).click()
  await finder.getByRole('button', { name: /Up to \$100/ }).click()
  await finder.getByRole('button', { name: 'Reveal my edit' }).click()
  await expect(finder.locator('.finder-results article')).toHaveCount(3)
  const recommendedPrices = await finder
    .locator('.finder-results article p')
    .allTextContents()
  assert.ok(
    recommendedPrices.every(
      (price) => Number(price.replace(/[^\d.]/g, '')) <= 100
    )
  )
  await finder
    .getByRole('button', { name: 'Discover piece', exact: true })
    .first()
    .click()
  await expect(page.locator('dialog.quick-modal')).toBeVisible()
  await page
    .locator('dialog.quick-modal')
    .getByRole('button', { name: 'Close quick view' })
    .click()
  await page.locator('dialog.quick-modal').waitFor({ state: 'detached' })
  assert.equal(await page.evaluate(() => document.body.style.overflow), '')

  await goto('/contact')
  await page.getByLabel('Name', { exact: true }).fill('Alex')
  await page.getByLabel('Email', { exact: true }).fill('alex@example.com')
  await page
    .getByRole('combobox', { name: 'Subject', exact: true })
    .selectOption('Gifting')
  await page
    .getByLabel('Message', { exact: false })
    .fill('A thoughtful demonstration message.')
  await page.getByRole('button', { name: 'Send demo message' }).click()
  await expect(page.getByText('Thank you for your note.')).toBeVisible()
  await goto('/')
  await page.locator('#newsletter-email').fill('alex@example.com')
  await page.getByRole('button', { name: 'Subscribe to newsletter' }).click()
  await expect(page.getByText('You are on the list.')).toBeVisible()
  await page.reload()
  await page.waitForTimeout(350)
  await expect(page.getByText('You are on the list.')).toBeVisible()

  const routes = [
    '/',
    '/shop',
    '/collections',
    ...collections.map((item) => `/collections/${item.slug}`),
    ...products.map((item) => `/product/${item.id}`),
    '/studio',
    '/gifting',
    '/story',
    '/wishlist',
    '/compare',
    '/bag',
    '/checkout',
    '/account',
    '/journal',
    ...articles.map((item) => `/journal/${item.slug}`),
    '/contact',
    '/faq',
    '/shipping',
    '/returns',
    '/care',
    '/size-guide',
  ]
  const linkedPaths = new Set()
  const imageUrls = new Set()
  for (const route of routes) {
    await goto(route)
    assert.ok(
      (await page.locator('main').innerText()).trim(),
      `Empty route: ${route}`
    )
    assert.ok(
      (await page.title()).includes('GEMORA'),
      `Missing title: ${route}`
    )
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth + 1
      ),
      false,
      `Desktop overflow: ${route}`
    )
    const assets = await page.evaluate(() => ({
      links: [...document.querySelectorAll('a[href]')].map((link) => link.href),
      images: [...document.images].map((image) => image.src),
    }))
    assets.links
      .filter((link) => link.startsWith(base))
      .forEach((link) => linkedPaths.add(new URL(link).pathname))
    assets.images.forEach((image) => imageUrls.add(image))
  }
  assert.deepEqual(
    [...linkedPaths].filter((path) => !routes.includes(path)),
    [],
    'Unknown internal links'
  )
  const brokenImages = await page.evaluate(
    async (urls) =>
      (
        await Promise.all(
          urls.map(
            (url) =>
              new Promise((resolve) => {
                const image = new Image()
                image.onload = () => resolve(null)
                image.onerror = () => resolve(url)
                image.src = url
              })
          )
        )
      ).filter(Boolean),
    [...imageUrls]
  )
  assert.deepEqual(brokenImages, [], 'Broken images')

  for (const width of [1280, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 844 })
    for (const route of [
      '/',
      '/shop',
      '/product/celeste-diamond-ring',
      '/studio',
      '/gifting',
      '/bag',
      '/checkout',
      '/journal',
      '/contact',
    ]) {
      await goto(route)
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth + 1
        ),
        false,
        `Overflow at ${width}px: ${route}`
      )
    }
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await goto('/')
  await page.getByRole('button', { name: 'Open menu' }).click()
  const menu = page.getByRole('dialog', { name: 'Mobile navigation' })
  await menu.getByRole('link', { name: 'Rings', exact: true }).click()
  await page.waitForURL('**/shop?category=Rings')
  await page.waitForTimeout(350)
  await page.getByRole('button', { name: /Filters/ }).click()
  await expect(filters).toBeVisible()
  await page.keyboard.press('Escape')
  await filters.waitFor({ state: 'detached' })
  await page
    .locator('.product-card')
    .first()
    .getByRole('button', { name: 'Quick view' })
    .click()
  await expect(page.locator('dialog.quick-modal')).toBeVisible()
  assert.equal(
    await page
      .locator('dialog.quick-modal')
      .evaluate((el) => el.scrollWidth > el.clientWidth + 1),
    false,
    'Mobile modal overflow'
  )
  await page.keyboard.press('Escape')

  const corrupted = await browser.newContext()
  await corrupted.addInitScript(() => {
    localStorage.setItem('gemora:bag', '{bad json')
    localStorage.setItem('gemora:wishlist', 'null')
    localStorage.setItem('gemora:profile', '{"name":null}')
    localStorage.setItem('gemora:gift', '[]')
    localStorage.setItem('gemora:orders', '[{},null]')
  })
  const brokenDataPage = await corrupted.newPage()
  await brokenDataPage.goto(`${base}/bag`)
  await expect(
    brokenDataPage.getByText('Your next story starts here.')
  ).toBeVisible()
  await corrupted.close()
  assert.deepEqual(errors, [])
  console.log(
    `Passed ${routes.length} routes, all internal links and ${imageUrls.size} images.`
  )
  console.log(
    'Shopping, nested dialogs, keyboard focus, filters, sizes, bag edits, undo, coupons, checkout, receipt, cross-tab persistence, studio, gifting and mobile checks passed.'
  )
} finally {
  await browser.close()
}
