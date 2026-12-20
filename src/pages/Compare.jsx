import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  Columns2,
  Copy,
  Plus,
  Search,
  X,
} from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { productById, products } from '../data/products'
import { matchesSearch } from '../utils/catalog'
import { money } from '../utils/commerce'
import {
  comparisonLimit,
  comparisonRows,
  decodeComparison,
  encodeComparison,
} from '../utils/comparison'
import Dialog from '../components/Dialog'
import { Eyebrow, MetalColorSelector } from '../components/ShopComponents'

function ComparePicker({ open, close }) {
  const { comparison, toggleComparison } = useStore()
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState('All')
  const [limit, setLimit] = useState(8)
  useEffect(() => {
    if (open) {
      setQuery('')
      setGroup('All')
      setLimit(8)
    }
  }, [open])
  useEffect(() => setLimit(8), [query, group])
  const results = products.filter(
    (product) =>
      !comparison.some((entry) => entry.id === product.id) &&
      (group === 'All' || product.group === group) &&
      matchesSearch(product, query)
  )
  return (
    <Dialog
      open={open}
      onClose={close}
      label="Add a piece to compare"
      className="compare-picker"
    >
      <div className="dialog-heading">
        <div>
          <Eyebrow>ONE MORE POSSIBILITY</Eyebrow>
          <h2>Find a piece.</h2>
        </div>
        <button
          type="button"
          className="icon-button"
          aria-label="Close comparison picker"
          onClick={close}
        >
          <X size={22} />
        </button>
      </div>
      <div className="compare-picker-body">
        <div className="compare-picker-controls">
          <label className="compare-picker-search">
            <Search size={17} />
            <span className="sr-only">Search pieces to compare</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="A name, a stone, a style"
              data-autofocus
            />
          </label>
          <label>
            <span className="sr-only">Jewelry type</span>
            <select
              value={group}
              onChange={(event) => setGroup(event.target.value)}
            >
              {['All', 'Rings', 'Necklaces', 'Earrings', 'Bracelets'].map(
                (item) => (
                  <option key={item} value={item}>
                    {item === 'All' ? 'All jewelry' : item}
                  </option>
                )
              )}
            </select>
          </label>
        </div>
        <p className="small-note" role="status">
          {results.length} {results.length === 1 ? 'piece' : 'pieces'} to
          consider. Choose up to three in total.
        </p>
        <div className="compare-picker-results">
          {results.slice(0, limit).map((product) => (
            <button
              type="button"
              key={product.id}
              className="compare-picker-item"
              disabled={comparison.length >= comparisonLimit}
              onClick={() => {
                if (toggleComparison(product)) close()
              }}
              aria-label={`Add ${product.name} to comparison`}
            >
              <img src={product.image} alt="" loading="lazy" />
              <span>
                <strong>{product.name}</strong>
                <small>
                  {product.material} / {money(product.price)}
                </small>
              </span>
              <Plus size={17} />
            </button>
          ))}
        </div>
        {!results.length && (
          <div className="compare-no-results">
            <h3>Nothing here, just yet.</h3>
            <p>Try another search or jewelry type.</p>
            <button
              className="text-link"
              onClick={() => {
                setQuery('')
                setGroup('All')
              }}
            >
              Clear search <ArrowRight size={14} />
            </button>
          </div>
        )}
        {results.length > limit && (
          <button
            type="button"
            className="text-link compare-more"
            onClick={() => setLimit(limit + 8)}
          >
            Show more pieces <Plus size={14} />
          </button>
        )}
      </div>
    </Dialog>
  )
}

export default function Compare() {
  const {
    comparison,
    removeComparison,
    replaceComparison,
    setCompareMetal,
    openQuickView,
    notify,
  } = useStore()
  const [params, setParams] = useSearchParams()
  const imported = params.get('pieces')
  const importedEntries = useMemo(() => decodeComparison(imported), [imported])
  const [pickerOpen, setPickerOpen] = useState(false)
  const [differences, setDifferences] = useState(false)
  const [shareState, setShareState] = useState('')
  const [shareWarning, setShareWarning] = useState('')
  const region = useRef(null)
  useEffect(() => {
    if (imported === null) return
    if (importedEntries.length) replaceComparison(importedEntries)
    else
      setShareWarning(
        'This link did not contain any current sample pieces. Your existing selection has been kept.'
      )
    const next = new URLSearchParams(params)
    next.delete('pieces')
    setParams(next, { replace: true })
  }, [imported, importedEntries, params, replaceComparison, setParams])
  const selection =
    imported !== null && importedEntries.length ? importedEntries : comparison
  const pieces = selection.map((entry) => ({
    ...entry,
    product: productById(entry.id),
  }))
  const rows = comparisonRows(selection)
  const activeDifferences = differences && pieces.length > 1
  const shownRows = activeDifferences
    ? rows.filter((row) => row.different)
    : rows
  const link = `${window.location.origin}/compare?pieces=${encodeURIComponent(encodeComparison(selection))}`
  const share = async () => {
    try {
      await navigator.clipboard.writeText(link)
      setShareState('copied')
      notify(
        'Comparison link copied',
        'Only the selected pieces and finishes are included.'
      )
    } catch {
      setShareState('manual')
    }
  }
  useEffect(() => setShareState(''), [comparison])
  const clear = () => {
    const previous = comparison
    replaceComparison([])
    notify('Your comparison has been cleared', '', {
      label: 'Undo',
      onClick: () => replaceComparison(previous),
    })
  }
  return (
    <>
      <section className="page-intro comparison-intro">
        <Eyebrow>A CLOSER LOOK, SIDE BY SIDE</Eyebrow>
        <h1>Find the one that feels like you.</h1>
        <p>Compare the little details that make each piece different.</p>
      </section>
      <section className="section-shell comparison-page">
        {shareWarning && (
          <p role="status" className="comparison-warning">
            {shareWarning}
          </p>
        )}
        {pieces.length ? (
          <>
            <div className="comparison-toolbar">
              <p aria-live="polite">
                {pieces.length} of {comparisonLimit} pieces selected
              </p>
              <div className="comparison-actions">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    disabled={pieces.length < 2}
                    checked={activeDifferences}
                    onChange={(event) => setDifferences(event.target.checked)}
                  />{' '}
                  Show differences only
                </label>
                <button className="text-link" onClick={share}>
                  {shareState === 'copied' ? (
                    <Check size={14} />
                  ) : (
                    <Copy size={14} />
                  )}{' '}
                  Share this edit
                </button>
                {pieces.length < comparisonLimit && (
                  <button
                    className="button button-outline"
                    onClick={() => setPickerOpen(true)}
                  >
                    <Plus size={15} /> Add a piece
                  </button>
                )}
              </div>
            </div>
            {shareState === 'manual' && (
              <label className="manual-share comparison-share">
                Copy your comparison link
                <input
                  readOnly
                  value={link}
                  onFocus={(event) => event.target.select()}
                />
              </label>
            )}
            <p className="comparison-mobile-hint">
              Swipe across to explore the details side by side.
            </p>
            <div
              className={`comparison-scroll ${pieces.length === 1 ? 'comparison-single' : ''}`}
              ref={region}
              tabIndex={0}
              role="region"
              aria-label="Jewelry comparison table"
              style={{ '--compare-columns': pieces.length }}
            >
              <table className="comparison-table">
                <caption className="sr-only">
                  Compare selected GEMORA sample jewelry. All specifications and
                  prices are demonstration content.
                </caption>
                <thead>
                  <tr>
                    <th className="comparison-label-cell" scope="col">
                      <span className="eyebrow">YOUR PERSONAL EDIT</span>
                      <p>
                        Every detail.
                        <br />
                        <em>Considered.</em>
                      </p>
                    </th>
                    {pieces.map(({ product }) => (
                      <th
                        key={product.id}
                        scope="col"
                        id={`compare-${product.id}`}
                      >
                        <div className="comparison-piece">
                          <button
                            className="icon-button comparison-remove"
                            aria-label={`Remove ${product.name} from comparison`}
                            onClick={() => removeComparison(product.id)}
                          >
                            <X size={18} />
                          </button>
                          <Link to={`/product/${product.id}`}>
                            <img src={product.image} alt={product.name} />
                          </Link>
                          <span className="comparison-piece-category">
                            {product.category}
                          </span>
                          <h2>
                            <Link to={`/product/${product.id}`}>
                              {product.name}
                            </Link>
                          </h2>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {shownRows.map((row) => (
                    <tr
                      key={row.key}
                      className={
                        activeDifferences ? 'comparison-different' : ''
                      }
                    >
                      <th scope="row" id={`compare-row-${row.key}`}>
                        {row.label}
                      </th>
                      {pieces.map(({ product, metal }, index) => (
                        <td
                          key={product.id}
                          headers={`compare-row-${row.key} compare-${product.id}`}
                        >
                          {row.key === 'metal' ? (
                            <div className="comparison-metal">
                              <MetalColorSelector
                                value={metal}
                                onChange={(value) =>
                                  setCompareMetal(product.id, value)
                                }
                                colors={product.colors}
                              />
                              <span>{metal}</span>
                            </div>
                          ) : (
                            row.values[index]
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr className="comparison-next">
                    <th scope="row">Your next step</th>
                    {pieces.map(({ product, metal }) => (
                      <td key={product.id}>
                        <button
                          className="button button-dark"
                          disabled={!product.available}
                          onClick={() => openQuickView(product, { metal })}
                        >
                          {product.available ? 'Choose options' : 'Unavailable'}
                          <ArrowRight size={15} />
                        </button>
                        <Link
                          className="text-link"
                          to={`/product/${product.id}`}
                        >
                          Explore the piece <ArrowRight size={13} />
                        </Link>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
            {activeDifferences && !shownRows.length && (
              <p className="comparison-warning" role="status">
                These pieces share the same listed specifications. Turn off the
                differences filter to see every detail.
              </p>
            )}
            <div className="comparison-bottom">
              <p>
                Illustrative photography and sample specifications. No real
                purchases are processed.
              </p>
              <button className="underlined-button" onClick={clear}>
                Clear comparison
              </button>
            </div>
          </>
        ) : (
          <div className="comparison-empty">
            <Columns2 size={36} strokeWidth={1} />
            <h2>A little perspective.</h2>
            <p>
              Bring up to three pieces together and find the details that matter
              to you.
            </p>
            <button
              className="button button-dark"
              onClick={() => setPickerOpen(true)}
            >
              Choose your first piece <Plus size={16} />
            </button>
            <Link className="text-link" to="/shop">
              Explore the full collection <ArrowRight size={15} />
            </Link>
          </div>
        )}
      </section>
      <ComparePicker open={pickerOpen} close={() => setPickerOpen(false)} />
    </>
  )
}
