import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { expect } from '@playwright/test'

const base = process.env.BASE_URL || 'http://127.0.0.1:5173'
const browser = await chromium.launch({
  headless: true,
  args: ['--no-sandbox'],
})
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  permissions: ['clipboard-read', 'clipboard-write'],
})
const page = await context.newPage()
const errors = []
page.on('pageerror', (error) => errors.push(error.message))
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(message.text())
})
const goto = async (route) => {
  await page.goto(`${base}${route}`)
  await page.waitForTimeout(450)
}
const stored = (key) =>
  page.evaluate(
    (key) => JSON.parse(localStorage.getItem(`gemora:${key}`) || 'null'),
    key
  )

try {
  await goto('/shop')
  const cards = page.locator('.product-card')
  await cards
    .nth(0)
    .getByRole('button', { name: 'White Gold', exact: true })
    .click()
  await cards
    .nth(0)
    .getByRole('button', { name: 'Compare Celeste Diamond Ring', exact: true })
    .click()
  await cards
    .nth(1)
    .getByRole('button', { name: 'Compare Solstice Gold Hoops', exact: true })
    .click()
  await cards
    .nth(2)
    .getByRole('button', {
      name: 'Compare Lumiere Diamond Necklace',
      exact: true,
    })
    .click()
  await expect(
    cards
      .nth(3)
      .getByRole('button', {
        name: 'Compare Eternity Tennis Bracelet',
        exact: true,
      })
  ).toBeDisabled()
  assert.equal((await stored('comparison')).length, 3)
  await page.locator('.catalog-toolbar .compare-link').click()
  await page.waitForURL('**/compare')
  await expect(page.locator('.comparison-piece')).toHaveCount(3)
  await expect(
    page.locator('.comparison-table tbody tr').first()
  ).toContainText('$705')
  await page.getByLabel('Show differences only', { exact: true }).check()
  await expect(page.locator('#compare-row-availability')).toHaveCount(0)
  await expect(page.locator('#compare-row-price')).toBeVisible()
  await page.getByLabel('Show differences only', { exact: true }).uncheck()
  await expect(page.locator('#compare-row-availability')).toBeVisible()
  await page
    .locator('.comparison-metal')
    .first()
    .getByRole('button', { name: 'Rose Gold', exact: true })
    .click()
  await expect(
    page.locator('.comparison-table tbody tr').first()
  ).toContainText('$700')
  await page
    .getByRole('button', { name: 'Share this edit', exact: true })
    .click()
  const sharedLink = await page.evaluate(() => navigator.clipboard.readText())
  assert.ok(sharedLink.includes('celeste-diamond-ring~rose'))
  const fresh = await browser.newContext()
  const shared = await fresh.newPage()
  await shared.goto(sharedLink)
  await expect(shared.locator('.comparison-piece')).toHaveCount(3)
  await expect(
    shared
      .locator('.comparison-metal')
      .first()
      .getByRole('button', { name: 'Rose Gold' })
  ).toHaveAttribute('aria-pressed', 'true')
  await fresh.close()
  await page
    .getByRole('button', { name: 'Remove Solstice Gold Hoops from comparison' })
    .click()
  await expect(page.locator('.comparison-piece')).toHaveCount(2)
  await page.getByRole('button', { name: 'Add a piece', exact: true }).click()
  const picker = page.getByRole('dialog', { name: 'Add a piece to compare' })
  await picker.getByLabel('Search pieces to compare').fill('evermore')
  await expect(picker.locator('.compare-picker-item')).toHaveCount(1)
  await picker
    .getByRole('button', { name: 'Add Evermore Diamond Ring to comparison' })
    .click()
  await picker.waitFor({ state: 'detached' })
  await expect(page.locator('.comparison-piece')).toHaveCount(3)
  await page.reload()
  await page.waitForTimeout(450)
  await expect(page.locator('.comparison-piece')).toHaveCount(3)
  await page
    .getByRole('button', { name: 'Clear comparison', exact: true })
    .click()
  await expect(page.locator('.comparison-empty')).toBeVisible()
  await page.getByRole('button', { name: 'Undo', exact: true }).click()
  await expect(page.locator('.comparison-piece')).toHaveCount(3)
  await page
    .locator('.comparison-next')
    .getByRole('button', { name: 'Choose options' })
    .first()
    .click()
  const quick = page.getByRole('dialog', {
    name: 'Quick view Celeste Diamond Ring',
  })
  await expect(
    quick.getByRole('button', { name: 'Rose Gold' })
  ).toHaveAttribute('aria-pressed', 'true')
  await quick.getByRole('button', { name: '8', exact: true }).click()
  await quick.getByRole('button', { name: /Add to bag/ }).click()
  const drawer = page.getByRole('dialog', { name: 'Shopping bag' })
  await expect(drawer).toBeVisible()
  assert.equal((await stored('bag'))[0].price, 700)
  await drawer.getByRole('button', { name: 'Close shopping bag' }).click()
  await drawer.waitFor({ state: 'detached' })

  await goto('/product/celeste-diamond-ring')
  await page.getByRole('button', { name: 'Find your fit', exact: true }).click()
  const ringGuide = page.getByRole('dialog', { name: 'Ring size guide' })
  await ringGuide
    .getByLabel('Finger circumference (mm)', { exact: true })
    .fill('100')
  await ringGuide
    .getByRole('button', { name: 'Find size', exact: true })
    .click()
  await expect(ringGuide.getByRole('alert')).toContainText('outside our sample')
  await ringGuide
    .getByRole('combobox', { name: 'Measurement method' })
    .selectOption('diameter')
  await ringGuide
    .getByLabel('Inside ring diameter (mm)', { exact: true })
    .fill('17.3')
  await ringGuide
    .getByRole('button', { name: 'Find size', exact: true })
    .click()
  await expect(ringGuide.locator('.fit-result')).toContainText('US 7')
  await ringGuide.getByLabel('Remember my guide size in this browser').check()
  await ringGuide
    .getByRole('button', { name: 'Use size 7', exact: true })
    .click()
  await ringGuide.waitFor({ state: 'detached' })
  await expect(
    page.getByRole('button', { name: '7', exact: true })
  ).toHaveAttribute('aria-pressed', 'true')
  assert.equal((await stored('fitPreferences')).Rings, '7')
  assert.equal(
    (await stored('bag')).length,
    1,
    'Fitting calculations must not add a piece to the bag'
  )
  await goto('/product/aurora-solitaire-ring')
  await expect(page.getByText('Your saved guide: US 7')).toBeVisible()
  await page.getByRole('button', { name: 'Use saved fit', exact: true }).click()
  await expect(
    page.getByRole('button', { name: '7', exact: true })
  ).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Find your fit', exact: true }).click()
  await ringGuide
    .getByRole('combobox', { name: 'Ring measurement unit' })
    .selectOption('in')
  await ringGuide
    .getByLabel('Finger circumference (in)', { exact: true })
    .fill('2.142')
  await ringGuide
    .getByRole('button', { name: 'Find size', exact: true })
    .click()
  await expect(ringGuide.locator('.fit-result')).toContainText('US 7')
  await page.keyboard.press('Escape')
  await ringGuide.waitFor({ state: 'detached' })

  await goto('/product/lumiere-diamond-necklace')
  await page.getByRole('button', { name: 'Length guide', exact: true }).click()
  const necklaceGuide = page.getByRole('dialog', {
    name: 'Necklace length guide',
  })
  await necklaceGuide.getByRole('button', { name: /20 in/ }).click()
  await expect(necklaceGuide.getByRole('img')).toHaveAttribute(
    'aria-label',
    /20 in/
  )
  await necklaceGuide
    .getByLabel('Remember my guide size in this browser')
    .check()
  await necklaceGuide
    .getByRole('button', { name: 'Use 20 in length', exact: true })
    .click()
  await necklaceGuide.waitFor({ state: 'detached' })
  await expect(
    page.getByRole('button', { name: '20 in', exact: true })
  ).toHaveAttribute('aria-pressed', 'true')
  assert.equal((await stored('fitPreferences')).Necklaces, '20 in')

  await goto('/product/eternity-tennis-bracelet')
  await page.getByRole('button', { name: 'Find your fit', exact: true }).click()
  const bracelet = page.getByRole('dialog', { name: 'Bracelet size guide' })
  await bracelet
    .getByLabel('Wrist circumference (cm)', { exact: true })
    .fill('17')
  await bracelet.getByRole('button', { name: 'Find size', exact: true }).click()
  await expect(bracelet.locator('.fit-result')).toContainText('Medium')
  await bracelet
    .getByRole('combobox', { name: 'Preferred bracelet fit' })
    .selectOption('relaxed')
  await bracelet
    .getByRole('combobox', { name: 'Bracelet measurement unit' })
    .selectOption('in')
  await expect(
    bracelet.getByLabel('Wrist circumference (in)', { exact: true })
  ).toHaveValue('6.693')
  await bracelet.getByRole('button', { name: 'Find size', exact: true }).click()
  await expect(bracelet.locator('.fit-result')).toContainText('Large')
  await bracelet.getByLabel('Remember my guide size in this browser').check()
  await bracelet.getByRole('button', { name: 'Use Large', exact: true }).click()
  await bracelet.waitFor({ state: 'detached' })
  await expect(
    page.getByRole('button', { name: 'Large', exact: true })
  ).toHaveAttribute('aria-pressed', 'true')
  await goto('/account')
  await page.getByRole('button', { name: 'Preferences', exact: true }).click()
  await expect(page.locator('.account-fit-preferences')).toContainText('Large')
  await page.getByRole('button', { name: 'Forget saved rings fit' }).click()
  assert.equal((await stored('fitPreferences')).Rings, '')

  await goto('/size-guide')
  await page
    .locator('.fitting-tools-options')
    .getByRole('button', { name: /Necklaces/ })
    .click()
  await expect(necklaceGuide.getByText('Saved guide: 20 in')).toBeVisible()
  await necklaceGuide.getByRole('button', { name: 'Forget saved size' }).click()
  assert.equal((await stored('fitPreferences')).Necklaces, '')
  await page.keyboard.press('Escape')
  await necklaceGuide.waitFor({ state: 'detached' })

  await goto('/shop?sort=price-low')
  const productLink = page
    .locator('.product-card')
    .nth(16)
    .locator('.product-image-link')
  await productLink.scrollIntoViewIfNeeded()
  await page.waitForTimeout(650)
  const previousScroll = await page.evaluate(() => scrollY)
  assert.ok(previousScroll > 1000)
  await productLink.click()
  await page.waitForURL('**/product/**')
  await page.waitForTimeout(450)
  assert.equal(await page.evaluate(() => scrollY), 0)
  await page.evaluate(() => scrollTo({ top: 600, behavior: 'instant' }))
  await page.waitForTimeout(250)
  const productScroll = await page.evaluate(() => scrollY)
  await page.goBack()
  await page.waitForURL('**/shop?sort=price-low')
  await page.waitForTimeout(600)
  assert.ok(
    Math.abs((await page.evaluate(() => scrollY)) - previousScroll) < 3,
    'Back navigation should restore catalog position'
  )
  await page.goForward()
  await page.waitForTimeout(600)
  assert.ok(
    Math.abs((await page.evaluate(() => scrollY)) - productScroll) < 3,
    'Forward navigation should restore the product position'
  )

  await page.setViewportSize({ width: 390, height: 844 })
  await goto('/compare')
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth
    ),
    false
  )
  const tableRegion = page.getByRole('region', {
    name: 'Jewelry comparison table',
  })
  await tableRegion.focus()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(300)
  assert.ok(await tableRegion.evaluate((node) => node.scrollLeft > 0))
  for (const route of [
    '/size-guide',
    '/product/celeste-diamond-ring',
    '/product/lumiere-diamond-necklace',
    '/product/eternity-tennis-bracelet',
  ]) {
    await goto(route)
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth
      ),
      false,
      `Mobile overflow: ${route}`
    )
  }
  const corrupted = await browser.newContext()
  await corrupted.addInitScript(() => {
    localStorage.setItem('gemora:comparison', '{"bad":true}')
    localStorage.setItem(
      'gemora:fitPreferences',
      '{"Rings":"99","Bracelets":null}'
    )
  })
  const recovery = await corrupted.newPage()
  await recovery.goto(`${base}/compare`)
  await expect(recovery.getByText('A little perspective.')).toBeVisible()
  await corrupted.close()
  assert.deepEqual(errors, [])
  console.log(
    'Comparison selection, finish pricing, sharing, limits, picker, saved fits, all fitting tools, scroll restoration, and mobile layout passed.'
  )
} finally {
  await browser.close()
}
