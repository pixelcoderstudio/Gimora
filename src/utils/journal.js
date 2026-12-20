import { normalizeSearch } from './catalog.js'

export function searchArticles(articles, category = 'All', query = '') {
  const terms = normalizeSearch(query).split(/\s+/).filter(Boolean)
  return articles.filter((article) => {
    if (category !== 'All' && article.category !== category) return false
    const text = normalizeSearch(
      [
        article.title,
        article.excerpt,
        article.category,
        ...article.topics,
        ...article.body,
        ...article.sections.flatMap((section) => [
          section.title,
          ...section.paragraphs,
        ]),
      ].join(' ')
    )
    return terms.every((term) => text.includes(term))
  })
}

export function relatedArticles(article, articles, limit = 3) {
  return articles
    .filter((item) => item.slug !== article.slug)
    .map((item) => ({
      article: item,
      score:
        (item.category === article.category ? 5 : 0) +
        item.topics.filter((topic) => article.topics.includes(topic)).length *
          3,
    }))
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.article.publishedAt.localeCompare(a.article.publishedAt)
    )
    .slice(0, limit)
    .map((item) => item.article)
}

export function articleProducts(article, products, limit = 4) {
  const groups = article.shopping?.groups
  const stone = article.shopping?.stone
  const selected = products.filter(
    (product) =>
      product.available &&
      (!groups || groups.includes(product.group)) &&
      (!stone || product.stone === stone)
  )
  return selected.slice(0, limit)
}
