export const normalizeSearch = (value = '') =>
  String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 ]/g, ' ')
    .trim()
export function matchesSearch(product, query) {
  const text = normalizeSearch(
    `${product.name} ${product.category} ${product.group} ${product.stone} ${product.material} ${product.colors.join(' ')}`
  )
  return normalizeSearch(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((token) => text.includes(token.replace(/s$/, '')))
}
export const emptyFilters = {
  category: 'All',
  q: '',
  min: '',
  max: '',
  material: 'All',
  color: 'All',
  stone: 'All',
  available: false,
  sort: 'popular',
  view: 'grid',
}
export function readFilters(params) {
  return Object.fromEntries(
    Object.entries(emptyFilters).map(([key, fallback]) => [
      key,
      key === 'available'
        ? params.get(key) === 'true'
        : params.get(key) || fallback,
    ])
  )
}
export function filterProducts(products, filters) {
  return products
    .filter(
      (p) =>
        (filters.category === 'All' ||
          p.group === filters.category ||
          p.category === filters.category) &&
        matchesSearch(p, filters.q) &&
        (filters.min === '' || p.price >= Number(filters.min)) &&
        (filters.max === '' || p.price <= Number(filters.max)) &&
        (filters.material === 'All' || p.material === filters.material) &&
        (filters.color === 'All' || p.colors.includes(filters.color)) &&
        (filters.stone === 'All' || p.stone === filters.stone) &&
        (!filters.available || p.available)
    )
    .sort((a, b) =>
      filters.sort === 'price-low'
        ? a.price - b.price
        : filters.sort === 'price-high'
          ? b.price - a.price
          : filters.sort === 'newest'
            ? b.addedAt - a.addedAt
            : b.popularity - a.popularity
    )
}
