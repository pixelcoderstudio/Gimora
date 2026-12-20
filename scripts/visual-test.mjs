import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright'
import { expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { featuredArticle } from '../src/data/articles.js'

const assets = [
  'campaign-muse.jpg',
  'campaign-muse-mobile.jpg',
  'category-rings-limestone.jpg',
  'category-necklaces-limestone.jpg',
  'category-earrings-limestone.jpg',
  'category-bracelets-limestone.jpg',
  'celeste-shadow.jpg',
]
for (const asset of assets)
  assert.ok(
    existsSync(new URL(`../public/images/${asset}`, import.meta.url)),
    `Missing visual asset: ${asset}`
  )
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
const violations = []
page.on('pageerror', (error) => errors.push(error.message))
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(message.text())
})
const audit = async (name) => {
  await page.waitForTimeout(650)
  const result = await new AxeBuilder({ page }).analyze()
  if (result.violations.length)
    violations.push({
      name,
      errors: result.violations.map((item) => ({
        id: item.id,
        targets: item.nodes.map((node) => node.target),
      })),
    })
}
const openHome = async () => {
  await page.goto(`${base}/`)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await page.waitForTimeout(1900)
}

try {
  await openHome()
  await expect(page.locator('.site-header')).toHaveClass(/is-home/)
  await expect(page.locator('.site-header')).not.toHaveClass(/scrolled/)
  await expect(page.locator('.campaign-hero h1')).toContainText(
    'Jewelry That Tells'
  )
  const hero = await page.locator('.campaign-hero').boundingBox()
  assert.equal(Math.round(hero.y), 0)
  assert.ok(hero.width >= 1440)
  const image = await page.locator('.campaign-image').evaluate((node) => ({
    loaded: node.complete && node.naturalWidth > 0,
    src: node.currentSrc,
  }))
  assert.ok(image.loaded && image.src.endsWith('/campaign-muse.jpg'))
  const type = await page.evaluate(() => ({
    brand: parseFloat(
      getComputedStyle(document.querySelector('.campaign-brand')).fontSize
    ),
    heading: parseFloat(
      getComputedStyle(document.querySelector('.campaign-content h1')).fontSize
    ),
  }))
  assert.ok(type.brand > type.heading)
  assert.equal(
    await page
      .locator(
        '.campaign-hero .product-card, .campaign-hero .hero-card, .campaign-hero .hero-stats, .campaign-hero .hero-proof'
      )
      .count(),
    0
  )
  await audit('Campaign and transparent navigation')
  await page.getByRole('button', { name: 'Toggle shop menu' }).click()
  await expect(page.locator('.mega-menu')).toBeVisible()
  await audit('Campaign mega menu')
  await page.keyboard.press('Escape')
  await page.locator('.mega-menu').waitFor({ state: 'detached' })
  await page.locator('.category-section').scrollIntoViewIfNeeded()
  await page.waitForTimeout(600)
  await expect(page.locator('.site-header')).toHaveClass(/scrolled/)
  await expect(page.locator('.category-card')).toHaveCount(4)
  const categoriesLoaded = await page
    .locator('.category-image img')
    .evaluateAll(async (images) => {
      await Promise.all(images.map((image) => image.decode()))
      return images.every((image) => image.naturalWidth > 0)
    })
  assert.ok(categoriesLoaded)

  await page.locator('.signature-chapters').scrollIntoViewIfNeeded()
  const tabs = page.getByRole('tablist', { name: 'Signature collections' })
  await expect(tabs).toHaveAttribute('aria-orientation', 'vertical')
  await page.getByRole('tab', { name: 'Golden Hour', exact: true }).click()
  for (const [name, slug] of [
    ['Golden Hour', 'golden-edit'],
    ['Eternal Diamonds', 'diamond-dreams'],
    ['Modern Heirlooms', 'modern-heirlooms'],
  ]) {
    const tab = page.getByRole('tab', { name, exact: true })
    await expect(tab).toHaveAttribute('aria-selected', 'true')
    const panel = page.getByRole('tabpanel', { name, exact: true })
    await expect(panel).toBeVisible()
    await expect(
      panel.getByRole('link', { name: 'Discover collection' })
    ).toHaveAttribute('href', `/collections/${slug}`)
    await expect(page.getByRole('tabpanel')).toHaveCount(1)
    await audit(`Collection chapter: ${name}`)
    await page.keyboard.press('ArrowDown')
  }
  await expect(
    page.getByRole('tab', { name: 'Golden Hour', exact: true })
  ).toBeFocused()
  await page.keyboard.press('End')
  await expect(
    page.getByRole('tab', { name: 'Modern Heirlooms', exact: true })
  ).toBeFocused()
  await page.keyboard.press('Home')
  await expect(
    page.getByRole('tab', { name: 'Golden Hour', exact: true })
  ).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(
    page.getByRole('tabpanel', { name: 'Golden Hour', exact: true })
  ).toBeFocused()
  await page
    .getByRole('tabpanel', { name: 'Golden Hour', exact: true })
    .getByRole('link', { name: 'Discover collection' })
    .click()
  await page.waitForURL('**/collections/golden-edit')
  await expect(page.locator('h1')).toHaveText('The Golden Edit')

  for (const width of [1280, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 844 })
    await openHome()
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth + 1
      ),
      false,
      `Home overflow at ${width}`
    )
    const currentSource = await page
      .locator('.campaign-image')
      .evaluate((node) => node.currentSrc)
    assert.ok(
      currentSource.endsWith(
        width <= 850 ? '/campaign-muse-mobile.jpg' : '/campaign-muse.jpg'
      )
    )
    await expect(page.locator('.campaign-actions .button')).toBeInViewport()
    if (width === 390) await audit('Mobile campaign')
    await page.locator('.signature-chapters').scrollIntoViewIfNeeded()
    await expect(tabs).toHaveAttribute(
      'aria-orientation',
      width <= 700 ? 'horizontal' : 'vertical'
    )
    await page.getByRole('tab', { name: 'Golden Hour', exact: true }).click()
    await page.keyboard.press(width <= 700 ? 'ArrowRight' : 'ArrowDown')
    await expect(
      page.getByRole('tab', { name: 'Eternal Diamonds', exact: true })
    ).toHaveAttribute('aria-selected', 'true')
    if (width === 390) await audit('Mobile collection chapter')
    await page.locator('.site-footer').scrollIntoViewIfNeeded()
    const signature = await page.locator('.footer-signature').boundingBox()
    assert.ok(signature.width <= width && signature.x >= 0)
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth + 1
      ),
      false,
      `Footer overflow at ${width}`
    )
    await page.goto(`${base}/journal`)
    await page.waitForTimeout(650)
    await expect(page.locator('.journal-cover h1')).toHaveText(
      featuredArticle.title
    )
    await expect(page.locator('.journal-feature')).toHaveAttribute(
      'href',
      `/journal/${featuredArticle.slug}`
    )
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth + 1
      ),
      false,
      `Journal overflow at ${width}`
    )
    if (width === 390) await audit('Mobile journal cover')
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openHome()
  assert.ok(
    await page
      .locator('.campaign-media')
      .evaluate(
        (node) =>
          new DOMMatrixReadOnly(getComputedStyle(node).transform).isIdentity
      )
  )
  const fallbackContext = await browser.newContext({
    viewport: { width: 320, height: 844 },
  })
  const fallback = await fallbackContext.newPage()
  await fallback.route('**/fonts.googleapis.com/**', (route) => route.abort())
  await fallback.route('**/fonts.gstatic.com/**', (route) => route.abort())
  for (const route of ['/', '/journal', '/shop']) {
    await fallback.goto(`${base}${route}`)
    await fallback.waitForTimeout(1000)
    assert.equal(
      await fallback.evaluate(
        () => document.documentElement.scrollWidth > innerWidth + 1
      ),
      false,
      `System-font overflow: ${route}`
    )
  }
  await fallbackContext.close()
  assert.deepEqual(errors, [])
  assert.deepEqual(violations, [])
  console.log(
    'Campaign composition, responsive photography, collection tabs, keyboard navigation, footer, journal cover and reduced-motion checks passed.'
  )
} finally {
  await browser.close()
}
