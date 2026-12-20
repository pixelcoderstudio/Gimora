import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Check,
  Copy,
  Grid2X2,
  List,
  Plus,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { catalogCategories } from '../data/categories'
import { collections } from '../data/collections'
import { productById, products } from '../data/products'
import {
  braceletSizes,
  designOptions,
  finishOptions,
  metals,
  necklaceLengths,
  pendantOptions,
  ringSizes,
  stoneOptions,
} from '../data/variants'
import {
  configuredPrice,
  defaultOptions,
  money,
  normalizeOptions,
} from '../utils/commerce'
import { emptyFilters, filterProducts, readFilters } from '../utils/catalog'
import { useLocalStorage } from '../hooks/useLocalStorage'
import {
  Breadcrumb,
  EmptyState,
  Eyebrow,
  FAQAccordion,
  GiftOptions,
  MetalColorSelector,
  ProductGallery,
  ProductGrid,
  ProductPurchase,
  ProductRail,
  SectionHeading,
  Stars,
  TextLink,
  TrustRow,
} from '../components/ShopComponents'
import { CollectionCard } from './Home'
import Dialog from '../components/Dialog'
import { CompareButton, CompareLink } from '../components/CompareButton'

const groups = ['All', 'Rings', 'Necklaces', 'Earrings', 'Bracelets']
export function Shop() {
  const [params, setParams] = useSearchParams()
  const filters = readFilters(params)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const filtered = useMemo(
    () => filterProducts(products, readFilters(params)),
    [params]
  )
  const update = (key, value, replace = false) => {
    // Read the committed URL so rapid changes cannot overwrite another filter during a transition.
    const next = new URLSearchParams(window.location.search)
    if (value === '' || value === false || value === emptyFilters[key])
      next.delete(key)
    else next.set(key, String(value))
    setParams(next, { replace })
  }
  const activeFilters = Object.entries(filters)
    .filter(
      ([key, value]) =>
        !['sort', 'view'].includes(key) && value !== emptyFilters[key]
    )
    .map(([key, value]) => ({
      key,
      label:
        key === 'available'
          ? 'In stock'
          : key === 'min'
            ? `From ${money(Number(value))}`
            : key === 'max'
              ? `Up to ${money(Number(value))}`
              : String(value),
    }))
  const rangeError =
    filters.min !== '' &&
    filters.max !== '' &&
    Number(filters.min) > Number(filters.max)
  const clear = () => setParams({})
  return (
    <>
      <section className="page-intro catalog-intro">
        <Eyebrow>THE GEMORA COLLECTION</Eyebrow>
        <h1>Pieces to make your own.</h1>
        <p>
          A thoughtful collection for every day, every occasion, every chapter.
        </p>
      </section>
      <section className="section-shell catalog-section">
        <div
          className="catalog-tabs"
          role="group"
          aria-label="Jewelry categories"
        >
          {groups.map((group) => (
            <button
              key={group}
              className={filters.category === group ? 'active' : ''}
              aria-pressed={filters.category === group}
              onClick={() => update('category', group)}
            >
              {group === 'All' ? 'Shop all' : group}
            </button>
          ))}
        </div>
        <div className="catalog-toolbar">
          <button
            className="filter-trigger"
            onClick={() => setFiltersOpen(true)}
          >
            <SlidersHorizontal size={18} /> Filters{' '}
            {activeFilters.length > 0 && <span>({activeFilters.length})</span>}
          </button>
          <span className="catalog-count" role="status">
            {filtered.length} pieces
          </span>
          <CompareLink />
          <div className="catalog-tools">
            <label className="catalog-search">
              <span className="sr-only">Search products</span>
              <input
                value={filters.q}
                onChange={(event) => update('q', event.target.value, true)}
                placeholder="Find a piece"
              />
            </label>
            <label className="sort-label">
              <span className="sr-only">Sort products</span>
              <select
                aria-label="Sort products"
                value={filters.sort}
                onChange={(event) => update('sort', event.target.value)}
              >
                <option value="popular">Most loved</option>
                <option value="newest">Newest</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
              </select>
            </label>
            <div className="view-toggle">
              <button
                aria-label="Grid view"
                aria-pressed={filters.view !== 'list'}
                onClick={() => update('view', 'grid')}
              >
                <Grid2X2 size={17} />
              </button>
              <button
                aria-label="List view"
                aria-pressed={filters.view === 'list'}
                onClick={() => update('view', 'list')}
              >
                <List size={19} />
              </button>
            </div>
          </div>
        </div>
        {activeFilters.length > 0 && (
          <div className="active-filters">
            {activeFilters.map((filter) => (
              <button
                key={filter.key}
                onClick={() => update(filter.key, emptyFilters[filter.key])}
                aria-label={`Remove filter ${filter.label}`}
              >
                {filter.label}
                <X size={12} />
              </button>
            ))}
            <button className="clear-filters" onClick={clear}>
              Clear all
            </button>
          </div>
        )}
        {filtered.length ? (
          <ProductGrid
            items={filtered}
            list={filters.view === 'list'}
            showCompare
          />
        ) : (
          <div className="no-results">
            <h2>Nothing here, just yet.</h2>
            <p>
              Try a different search or give your filters a little more room.
            </p>
            <button className="text-link" onClick={clear}>
              Clear all filters <ArrowRight size={15} />
            </button>
          </div>
        )}
      </section>
      <Dialog
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        label="Product filters"
        className="filter-drawer"
        side="right"
      >
        <div className="dialog-heading">
          <div>
            <Eyebrow>A MORE PERSONAL EDIT</Eyebrow>
            <h2>Find your piece.</h2>
          </div>
          <button
            className="icon-button"
            aria-label="Close filters"
            onClick={() => setFiltersOpen(false)}
          >
            <X size={22} />
          </button>
        </div>
        <div className="filter-fields">
          <label>
            Category
            <select
              aria-label="Category"
              value={filters.category}
              onChange={(event) => update('category', event.target.value)}
            >
              {[...new Set([...groups, ...catalogCategories])].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <div className="filter-price">
            <label>
              Minimum price
              <input
                type="number"
                min="0"
                value={filters.min}
                placeholder="$0"
                onChange={(event) =>
                  update(
                    'min',
                    event.target.value === ''
                      ? ''
                      : String(Math.max(0, Number(event.target.value))),
                    true
                  )
                }
              />
            </label>
            <label>
              Maximum price
              <input
                type="number"
                min="0"
                value={filters.max}
                placeholder="Any"
                onChange={(event) =>
                  update(
                    'max',
                    event.target.value === ''
                      ? ''
                      : String(Math.max(0, Number(event.target.value))),
                    true
                  )
                }
              />
            </label>
          </div>
          {rangeError && (
            <p className="field-error" role="alert">
              Maximum price must be at least the minimum price.
            </p>
          )}
          <label>
            Material
            <select
              aria-label="Material"
              value={filters.material}
              onChange={(event) => update('material', event.target.value)}
            >
              {['All', '14k Gold', '18k Gold Vermeil'].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            Gold color
            <select
              aria-label="Gold color"
              value={filters.color}
              onChange={(event) => update('color', event.target.value)}
            >
              {['All', ...metals.map((item) => item.name)].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            Stone type
            <select
              aria-label="Stone type"
              value={filters.stone}
              onChange={(event) => update('stone', event.target.value)}
            >
              {['All', 'Diamond', 'Pearl', 'None'].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={filters.available}
              onChange={(event) => update('available', event.target.checked)}
            />{' '}
            In stock only
          </label>
        </div>
        <div className="filter-footer">
          <button
            className="button button-dark full-width"
            disabled={rangeError}
            onClick={() => setFiltersOpen(false)}
          >
            Show {filtered.length} pieces <ArrowRight size={16} />
          </button>
          <button className="underlined-button" onClick={clear}>
            Clear all filters
          </button>
        </div>
      </Dialog>
    </>
  )
}
export function CollectionsIndex() {
  return (
    <>
      <div className="page-intro">
        <Eyebrow>THE GEMORA WORLD</Eyebrow>
        <h1>Stories in every detail.</h1>
        <p>
          Each collection, its own point of view. Each piece, a place in your
          story.
        </p>
      </div>
      <section className="section-shell collections-index">
        <h2 className="sr-only">Explore all collections</h2>
        <div className="collection-grid">
          {collections.map((collection, index) => (
            <CollectionCard
              key={collection.slug}
              collection={collection}
              index={index}
            />
          ))}
        </div>
      </section>
    </>
  )
}
export function CollectionDetail() {
  const { slug } = useParams()
  const collection = collections.find((item) => item.slug === slug)
  if (!collection)
    return (
      <EmptyState
        title="Collection not found"
        text="There are more stories to discover."
        to="/collections"
        action="Explore collections"
      />
    )
  const items = products.filter((product) => product.collections.includes(slug))
  const related = collections.filter((item) => item.slug !== slug).slice(0, 3)
  return (
    <>
      <section
        className="collection-hero"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(26,22,19,.72), rgba(26,22,19,.1)), url(${collection.image})`,
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Eyebrow light>GEMORA / {collection.label}</Eyebrow>
          <h1>{collection.name}</h1>
          <p>{collection.description}</p>
          <a href="#collection-pieces" className="button button-light">
            Explore the collection <ArrowRight size={16} />
          </a>
        </motion.div>
      </section>
      <section
        id="collection-pieces"
        className="section-shell collection-products"
      >
        <SectionHeading
          eyebrow="THOUGHTFULLY CHOSEN"
          title="Pieces to make your own"
          description={`${items.length} pieces in this collection.`}
        />
        <ProductGrid items={items} />
      </section>
      <section className="section-shell related-collections">
        <SectionHeading
          eyebrow="KEEP EXPLORING"
          title="Another story awaits."
        />
        <div className="collection-grid">
          {related.map((item, index) => (
            <CollectionCard key={item.slug} collection={item} index={index} />
          ))}
        </div>
      </section>
    </>
  )
}
export function ProductDetail() {
  const { id } = useParams()
  const { trackView, recentlyViewed, notify } = useStore()
  const product = productById(id)
  const [price, setPrice] = useState(product?.price || 0)
  const [copied, setCopied] = useState(false)
  const [manualShare, setManualShare] = useState(false)
  const [selectedMetal, setSelectedMetal] = useState(product?.colors[0])
  const onPriceChange = useCallback((nextPrice, options) => {
    setPrice(nextPrice)
    setSelectedMetal(options.metal)
  }, [])
  useEffect(() => {
    trackView(id)
    setCopied(false)
    setPrice(product?.price || 0)
  }, [id, trackView, product?.price])
  if (!product)
    return (
      <EmptyState
        title="This piece is not here."
        text="Explore the rest of the collection to find something you love."
      />
    )
  const related = products
    .filter((item) => item.group === product.group && item.id !== product.id)
    .slice(0, 4)
  const recent = recentlyViewed
    .map(productById)
    .filter((item) => item && item.id !== product.id)
    .slice(0, 4)
  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      notify('Link copied', 'A little beauty to share.')
    } catch {
      setManualShare(true)
    }
  }
  return (
    <>
      <div className="section-shell product-detail-shell">
        <Breadcrumb
          items={[{ label: 'Shop', to: '/shop' }, { label: product.name }]}
        />
        <div className="product-detail">
          <ProductGallery key={product.id} product={product} />
          <div className="product-detail-copy">
            <Eyebrow>{product.category}</Eyebrow>
            <h1>{product.name}</h1>
            <div className="detail-price-row">
              <p className="detail-price" aria-live="polite">
                {money(price)}
              </p>
              <span>USD</span>
            </div>
            <div className="detail-rating">
              <Stars value={product.rating} size={12} />
              <span>{product.rating.toFixed(1)} / Demonstration rating</span>
            </div>
            <p className="detail-description">{product.description}</p>
            <p className="availability-note">
              {product.available
                ? 'Available to explore in this demo.'
                : 'Currently unavailable in the sample catalog.'}
            </p>
            <ProductPurchase
              key={product.id}
              product={product}
              onPriceChange={onPriceChange}
            />
            <details className="product-gift">
              <summary>
                A little extra thought <Plus size={17} />
              </summary>
              <GiftOptions />
            </details>
            {['Rings', 'Necklaces', 'Bracelets'].includes(product.group) && (
              <Link
                className="customize-link"
                to={`/studio?product=${product.id}`}
              >
                Make it your own <ArrowRight size={15} />
              </Link>
            )}
            <FAQAccordion
              items={[
                {
                  question: 'Details & materials',
                  answer: `${product.materialDetail} Sample stone: ${product.stone}. Reference ${product.sku}. Photography is illustrative.`,
                },
                {
                  question: 'Delivery & returns',
                  answer:
                    'Standard delivery is $8, or complimentary on a subtotal of $250. Express is $22. These are demo calculations only; no products are shipped.',
                },
                {
                  question: 'Looking after your piece',
                  answer:
                    'Keep pieces separately in a soft pouch. Avoid fragrance and moisture, and wipe gently with a soft cloth. Ask a jeweler about care for real precious materials.',
                },
              ]}
            />
            <TrustRow />
            <div className="share-row">
              <CompareButton product={product} metal={selectedMetal} detailed />
              <button className="underlined-button" onClick={share}>
                {copied ? <Check size={14} /> : <Copy size={14} />}{' '}
                {copied ? 'Link copied' : 'Share this piece'}
              </button>
            </div>
            {manualShare && (
              <label className="manual-share">
                Copy this link
                <input
                  readOnly
                  value={window.location.href}
                  onFocus={(event) => event.target.select()}
                />
              </label>
            )}
          </div>
        </div>
      </div>
      <section className="section-shell related-products">
        <SectionHeading
          eyebrow="A LITTLE MORE TO LOVE"
          title="Beautiful together."
          link="/shop"
          linkLabel="Explore all jewelry"
        />
        <ProductGrid items={related} />
      </section>
      {recent.length > 0 && (
        <section className="section-shell recently-rail">
          <SectionHeading eyebrow="RECENTLY ADMIRED" title="A second look." />
          <ProductRail items={recent} id="recent-rail" />
        </section>
      )}
    </>
  )
}

function ChoiceSelect({ label, value, onChange, options }) {
  return (
    <label className="studio-select">
      {label}
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option
            key={typeof option === 'string' ? option : option.name}
            value={typeof option === 'string' ? option : option.name}
          >
            {typeof option === 'string'
              ? option
              : `${option.name}${option.adjustment ? ` (+${money(option.adjustment)})` : ''}`}
          </option>
        ))}
      </select>
    </label>
  )
}
const studioSteps = ['Your piece', 'The finish', 'The details', 'Your creation']
const validDraft = (value) => {
  const product = productById(value?.productId)
  return product?.available &&
    ['Rings', 'Necklaces', 'Bracelets'].includes(product.group)
    ? {
        productId: product.id,
        options: normalizeOptions(product, {
          ...value.options,
          customized: 'Yes',
        }),
      }
    : null
}
export function Studio() {
  const [params] = useSearchParams()
  const [savedDraft, setSavedDraft] = useLocalStorage(
    'studioDraft',
    null,
    validDraft
  )
  const requested = productById(params.get('product'))
  const initial =
    requested?.available &&
    ['Rings', 'Necklaces', 'Bracelets'].includes(requested.group)
      ? requested
      : productById(savedDraft?.productId) || products[0]
  const [productId, setProductId] = useState(initial.id)
  const [options, setOptions] = useState(() =>
    savedDraft?.productId === initial.id
      ? savedDraft.options
      : defaultOptions(initial, true)
  )
  const [step, setStep] = useState(0)
  const { addItem, notify } = useStore()
  const product = productById(productId)
  const candidates = products.filter(
    (item) =>
      item.available && ['Rings', 'Necklaces', 'Bracelets'].includes(item.group)
  )
  const price = configuredPrice(product, options)
  const set = (key, value) =>
    setOptions((current) => ({ ...current, [key]: value }))
  const changePiece = (id) => {
    setProductId(id)
    setOptions(defaultOptions(productById(id), true))
  }
  return (
    <>
      <div className="page-intro studio-intro">
        <Eyebrow>THE GEMORA STUDIO</Eyebrow>
        <h1>Make it a little more you.</h1>
        <p>A few considered choices. A piece with your point of view.</p>
      </div>
      <div className="section-shell studio-layout">
        <div className="studio-visual">
          <img
            src={product.image}
            alt={`Illustrative photograph of ${product.name}`}
          />
          <div className="studio-image-caption">
            <span>{product.name}</span>
            <span>{money(price)}</span>
          </div>
          <p className="small-note">
            Sample photography, not a live rendering. Your choices appear in the
            configuration summary.
          </p>
        </div>
        <div className="studio-controls">
          <div
            className="studio-steps"
            role="group"
            aria-label="Customization steps"
          >
            {studioSteps.map((label, index) => (
              <button
                key={label}
                className={index === step ? 'on' : ''}
                aria-pressed={index === step}
                onClick={() => setStep(index)}
              >
                <span>{String(index + 1).padStart(2, '0')}</span>
                {label}
              </button>
            ))}
          </div>
          <h2>{studioSteps[step]}.</h2>
          {step === 0 && (
            <>
              <label className="studio-select">
                Choose a piece
                <select
                  aria-label="Choose a piece"
                  value={productId}
                  onChange={(event) => changePiece(event.target.value)}
                >
                  {candidates.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
              <p className="studio-description">{product.description}</p>
            </>
          )}
          {step === 1 && (
            <>
              <div className="option-block">
                <div className="option-label">
                  Metal color <span>{options.metal}</span>
                </div>
                <MetalColorSelector
                  colors={product.colors}
                  value={options.metal}
                  onChange={(value) => set('metal', value)}
                />
              </div>
              {product.group === 'Rings' ? (
                <ChoiceSelect
                  label="Finish"
                  value={options.finish}
                  onChange={(value) => set('finish', value)}
                  options={finishOptions}
                />
              ) : product.group === 'Necklaces' ? (
                <ChoiceSelect
                  label="Chain length"
                  value={options.length}
                  onChange={(value) => set('length', value)}
                  options={necklaceLengths}
                />
              ) : (
                <ChoiceSelect
                  label="Bracelet size"
                  value={options.size}
                  onChange={(value) => set('size', value)}
                  options={braceletSizes}
                />
              )}
            </>
          )}
          {step === 2 &&
            (product.group === 'Rings' ? (
              <>
                <ChoiceSelect
                  label="Ring size"
                  value={options.size}
                  onChange={(value) => set('size', value)}
                  options={ringSizes}
                />
                <ChoiceSelect
                  label="Stone selection"
                  value={options.stone}
                  onChange={(value) => set('stone', value)}
                  options={stoneOptions}
                />
              </>
            ) : product.group === 'Necklaces' ? (
              <ChoiceSelect
                label="Pendant"
                value={options.pendant}
                onChange={(value) => set('pendant', value)}
                options={pendantOptions}
              />
            ) : (
              <ChoiceSelect
                label="Design"
                value={options.design}
                onChange={(value) => set('design', value)}
                options={designOptions}
              />
            ))}
          {step === 3 && (
            <div className="configuration">
              <h3>{product.name}</h3>
              <dl>
                {Object.entries(options)
                  .filter(([key]) => key !== 'customized')
                  .map(([key, value]) => (
                    <div key={key}>
                      <dt>{key}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
              </dl>
            </div>
          )}
          <div className="studio-total" aria-live="polite">
            <span>Configured demo price</span>
            <strong>{money(price)}</strong>
          </div>
          <div className="studio-nav">
            <button
              className="underlined-button"
              disabled={step === 0}
              onClick={() => setStep(step - 1)}
            >
              Back
            </button>
            {step < 3 ? (
              <button
                className="button button-dark"
                onClick={() => setStep(step + 1)}
              >
                Continue <ArrowRight size={16} />
              </button>
            ) : (
              <button
                className="button button-dark"
                onClick={() => addItem(product, options)}
              >
                Add customized piece to bag <ArrowRight size={16} />
              </button>
            )}
          </div>
          <button
            className="text-link save-design"
            onClick={() => {
              setSavedDraft({ productId, options })
              notify(
                'Design saved in this browser',
                'Return to the studio whenever you like.'
              )
            }}
          >
            Save this design <ArrowRight size={14} />
          </button>
          <p className="small-note">
            Prices and customization options are illustrative. No real jewelry
            is produced.
          </p>
        </div>
      </div>
    </>
  )
}
