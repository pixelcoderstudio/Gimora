import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright'
import { expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import {
  articleCategories,
  articles,
  featuredArticle,
  homepageJournalArticles,
} from '../src/data/articles.js'
import { journalExpansion } from '../src/data/journalExpansion.js'
import { products } from '../src/data/products.js'
import {
  articleProducts,
  relatedArticles,
  searchArticles,
} from '../src/utils/journal.js'

assert.equal(articles.length, 40)
assert.equal(journalExpansion.length, 24)
assert.equal(
  new Set(articles.map((article) => article.slug)).size,
  articles.length
)
assert.equal(
  new Set(articles.map((article) => article.title)).size,
  articles.length
)
assert.equal(articles.filter((article) => article.featured).length, 1)
assert.equal(homepageJournalArticles.length, 3)
assert.equal(
  new Set(journalExpansion.map((article) => article.body.join(' '))).size,
  24
)
for (const article of articles) {
  assert.ok(
    existsSync(new URL(`../public${article.image}`, import.meta.url)),
    `Missing image: ${article.slug}`
  )
  assert.ok(article.imageAlt.length > 15)
  assert.ok(Number.isFinite(Date.parse(article.publishedAt)))
  assert.equal(
    article.readingMinutes,
    Math.max(1, Math.ceil(article.wordCount / 220))
  )
  assert.ok(articleCategories.includes(article.category))
  const related = relatedArticles(article, articles)
  assert.equal(related.length, 3)
  assert.equal(new Set(related.map((item) => item.slug)).size, 3)
  assert.ok(related.every((item) => item.slug !== article.slug))
  if (article.sections.length) {
    assert.ok(article.wordCount >= 250, `Incomplete article: ${article.slug}`)
    assert.equal(article.sections.length, 3)
    assert.ok(
      article.sections.every(
        (section) =>
          section.title &&
          section.paragraphs.every((paragraph) => paragraph.length > 120)
      )
    )
    const recommendations = articleProducts(article, products)
    assert.ok(recommendations.length > 0)
    assert.ok(
      recommendations.every(
        (product) =>
          product.available &&
          article.shopping.groups.includes(product.group) &&
          (!article.shopping.stone || product.stone === article.shopping.stone)
      )
    )
  }
}
assert.equal(
  searchArticles(articles, 'Jewelry Care', 'ultrasonic pearls')[0].slug,
  'keeping-pearls-comfortable-and-luminous'
)
assert.equal(
  searchArticles(articles, 'All', '  GOLD  VERMEIL  OVERCLEANING  ').length,
  1
)
assert.equal(
  searchArticles(articles, 'All', 'no-matching-journal-story').length,
  0
)
console.log(
  'Journal data, unique content, reading times, photos, search and related recommendations passed.'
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
page.on('pageerror', (error) => errors.push(error.message))
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(message.text())
})
page.on('response', (response) => {
  if (response.url().startsWith(base) && response.status() >= 400)
    errors.push(`${response.status()} ${response.url()}`)
})
const goto = async (route) => {
  await page.goto(`${base}${route}`)
  await page.waitForTimeout(400)
}
const accessibility = []
const audit = async (name) => {
  await page.waitForTimeout(450)
  const result = await new AxeBuilder({ page }).analyze()
  if (result.violations.length)
    accessibility.push({
      name,
      violations: result.violations.map((item) => ({
        id: item.id,
        targets: item.nodes.map((node) => node.target),
      })),
    })
}

try {
  await goto('/journal')
  await expect(page.locator('.article-grid .article-card')).toHaveCount(12)
  await expect(page.locator('.journal-results-count')).toContainText(
    'Showing 12 of 40 stories'
  )
  await expect(page.locator('.journal-feature')).toHaveAttribute(
    'href',
    `/journal/${featuredArticle.slug}`
  )
  await audit('Journal index')
  await page.getByRole('button', { name: 'Show more stories' }).click()
  await expect(page.locator('.article-grid .article-card')).toHaveCount(24)
  await expect(
    page.locator(`#journal-story-${articles[12].slug}`)
  ).toBeFocused()
  await page.getByRole('button', { name: 'Show more stories' }).click()
  await expect(page.locator('.article-grid .article-card')).toHaveCount(36)
  await page.getByRole('button', { name: 'Show more stories' }).click()
  await expect(page.locator('.article-grid .article-card')).toHaveCount(40)
  await expect(
    page.getByRole('button', { name: 'Show more stories' })
  ).toHaveCount(0)
  await page.reload()
  await page.waitForTimeout(450)
  await expect(page.locator('.article-grid .article-card')).toHaveCount(40)
  const target = page.locator(`#journal-story-${articles[25].slug}`)
  await target.scrollIntoViewIfNeeded()
  await page.waitForTimeout(400)
  const previousScroll = await page.evaluate(() => scrollY)
  await target.click()
  await page.waitForURL(`**/journal/${articles[25].slug}`)
  await expect(page.locator('h1')).toHaveText(articles[25].title)
  await page.goBack()
  await page.waitForTimeout(600)
  await expect(page.locator('.article-grid .article-card')).toHaveCount(40)
  assert.ok(
    Math.abs((await page.evaluate(() => scrollY)) - previousScroll) < 3,
    'Expanded journal should restore browsing position'
  )

  for (const category of articleCategories.filter((item) => item !== 'All')) {
    await page.getByRole('button', { name: category, exact: true }).click()
    const expected = articles.filter(
      (article) => article.category === category
    ).length
    await expect(page.locator('.article-grid .article-card')).toHaveCount(
      expected
    )
    await expect(
      page.getByRole('button', { name: category, exact: true })
    ).toHaveAttribute('aria-pressed', 'true')
  }
  await page.getByRole('button', { name: 'Jewelry Care', exact: true }).click()
  await page.getByLabel('Search stories').fill('ultrasonic pearls')
  await expect(page.locator('.article-grid .article-card')).toHaveCount(1)
  await expect(page.locator('.article-grid .article-card h3')).toHaveText(
    'Keeping pearls comfortable and luminous'
  )
  await page.reload()
  await page.waitForTimeout(450)
  await expect(page.getByLabel('Search stories')).toHaveValue(
    'ultrasonic pearls'
  )
  await expect(page.locator('.article-grid .article-card')).toHaveCount(1)
  await page.getByLabel('Search stories').fill('no-matching-journal-story')
  await expect(page.getByText('No stories found.')).toBeVisible()
  await page.getByRole('button', { name: 'Clear filters', exact: true }).click()
  await expect(page.locator('.article-grid .article-card')).toHaveCount(12)

  const auditedCategories = new Set()
  for (const article of articles) {
    await goto(`/journal/${article.slug}`)
    await expect(page.locator('h1')).toHaveText(article.title)
    await expect(
      page.locator('.article-body .article-copy-section')
    ).toHaveCount(article.sections.length)
    for (const section of article.sections)
      await expect(
        page
          .locator('.article-body')
          .getByRole('heading', { name: section.title, exact: true })
      ).toBeVisible()
    await expect(page).toHaveTitle(`${article.title} | GEMORA`)
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      `${article.excerpt} From the GEMORA demonstration journal.`
    )
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      `${base}${article.image}`
    )
    await expect(page.locator('.related-articles .article-card')).toHaveCount(3)
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth + 1
      ),
      false
    )
    if (article.sections.length && !auditedCategories.has(article.category)) {
      await audit(article.category)
      auditedCategories.add(article.category)
    }
  }
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 })
    await goto('/journal')
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth + 1
      ),
      false,
      `Journal overflow at ${width}`
    )
    await page.getByRole('button', { name: 'Show more stories' }).click()
    await expect(page.locator('.article-grid .article-card')).toHaveCount(24)
    await goto('/journal/choosing-jewelry-when-you-do-not-know-their-size')
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth + 1
      ),
      false,
      `Article overflow at ${width}`
    )
  }
  await audit('Mobile article')
  await goto('/')
  await expect(page.locator('.journal-preview-story')).toHaveCount(3)
  for (const article of homepageJournalArticles)
    await expect(
      page
        .locator('.journal-preview')
        .getByRole('heading', { name: article.title, exact: true })
    ).toBeVisible()
  assert.deepEqual(errors, [])
  assert.deepEqual(accessibility, [])
  console.log(
    'All 40 article routes, search, category filters, load-more persistence, related content, metadata, mobile layouts, and journal accessibility checks passed.'
  )
} finally {
  await browser.close()
}
