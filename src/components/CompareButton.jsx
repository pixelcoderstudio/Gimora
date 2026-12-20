import { Check, Columns2, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { comparisonLimit } from '../utils/comparison'

export function CompareButton({ product, metal, detailed = false }) {
  const { comparison, toggleComparison } = useStore()
  const selected = comparison.some((entry) => entry.id === product.id)
  const full = !selected && comparison.length >= comparisonLimit
  return (
    <button
      type="button"
      className={`compare-toggle ${selected ? 'selected' : ''} ${detailed ? 'compare-toggle-detail' : ''}`}
      aria-label={
        selected
          ? `Remove ${product.name} from comparison`
          : `Compare ${product.name}`
      }
      aria-pressed={selected}
      disabled={full}
      title={
        full
          ? 'Your comparison holds three pieces. Remove one to add another.'
          : undefined
      }
      onClick={() => toggleComparison(product, metal)}
    >
      {selected ? <Check size={13} /> : <Plus size={13} />}
      <span>
        {selected
          ? detailed
            ? 'In your comparison'
            : 'Comparing'
          : detailed
            ? 'Compare this piece'
            : 'Compare'}
      </span>
    </button>
  )
}

export function CompareLink({ className = '' }) {
  const { comparison } = useStore()
  return (
    <Link
      to="/compare"
      className={`compare-link ${className}`}
      aria-label={`Compare pieces, ${comparison.length} selected`}
    >
      <Columns2 size={16} strokeWidth={1.4} />
      <span>Compare{comparison.length ? ` (${comparison.length})` : ''}</span>
    </Link>
  )
}
