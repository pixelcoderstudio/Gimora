import { useId, useState } from 'react'
import { ArrowRight, Check, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import {
  braceletGuide,
  chainGuide,
  fitGroups,
  recommendBracelet,
  recommendRing,
  ringGuide,
} from '../data/sizing'
import Dialog from './Dialog'

const guideTitles = {
  Rings: 'Ring size guide',
  Necklaces: 'Necklace length guide',
  Bracelets: 'Bracelet size guide',
}
const displaySize = (group, size) => (group === 'Rings' ? `US ${size}` : size)

function RingDiagram({ method }) {
  return (
    <div className="ring-guide-illustration" aria-hidden="true">
      <svg viewBox="0 0 240 115">
        <circle
          cx="120"
          cy="55"
          r="43"
          fill="none"
          stroke="#c5a46d"
          strokeWidth="8"
        />
        <circle
          cx="120"
          cy="55"
          r="37"
          fill="none"
          stroke="#a68b5e"
          strokeWidth="1"
        />
        {method === 'diameter' ? (
          <>
            <path
              d="M82 55h76M85 50l-4 5 4 5m70-10 4 5-4 5"
              stroke="#655f58"
              strokeWidth="1"
              fill="none"
            />
          </>
        ) : (
          <circle
            cx="120"
            cy="55"
            r="53"
            fill="none"
            stroke="#655f58"
            strokeWidth="1"
            strokeDasharray="3 5"
          />
        )}
      </svg>
      <span>
        {method === 'diameter'
          ? 'Measure the inside edge to edge.'
          : 'Measure once around your finger.'}
      </span>
    </div>
  )
}

function RingTool({ onSelect, rememberControl }) {
  const id = useId()
  const [method, setMethod] = useState('circumference')
  const [unit, setUnit] = useState('mm')
  const [measure, setMeasure] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const unitChange = (next) => {
    if (measure && Number.isFinite(Number(measure)))
      setMeasure(
        String(
          Number(
            (
              (Number(measure) * (unit === 'in' ? 25.4 : 1)) /
              (next === 'in' ? 25.4 : 1)
            ).toFixed(3)
          )
        )
      )
    setUnit(next)
    setResult(null)
    setError('')
  }
  const calculate = (event) => {
    event.preventDefault()
    const recommendation = recommendRing(measure, unit, method)
    setError(recommendation.error || '')
    setResult(recommendation.error ? null : recommendation)
  }
  const length = (mm) =>
    `${unit === 'in' ? (mm / 25.4).toFixed(2) : mm.toFixed(1)} ${unit}`
  return (
    <>
      <p>
        Use a strip of paper around your finger, or measure the inside diameter
        of a ring that fits comfortably.
      </p>
      <RingDiagram method={method} />
      <form onSubmit={calculate} noValidate>
        <div className="fit-method-fields">
          <label>
            Measurement method
            <select
              aria-label="Measurement method"
              value={method}
              onChange={(event) => {
                setMethod(event.target.value)
                setMeasure('')
                setResult(null)
                setError('')
              }}
            >
              <option value="circumference">Finger circumference</option>
              <option value="diameter">Inside ring diameter</option>
            </select>
          </label>
          <label>
            Unit
            <select
              aria-label="Ring measurement unit"
              value={unit}
              onChange={(event) => unitChange(event.target.value)}
            >
              <option value="mm">Millimeters</option>
              <option value="in">Inches</option>
            </select>
          </label>
        </div>
        <label htmlFor={`${id}-measure`}>
          {method === 'diameter'
            ? 'Inside ring diameter'
            : 'Finger circumference'}{' '}
          ({unit})
        </label>
        <div className="measure-input">
          <input
            id={`${id}-measure`}
            type="number"
            inputMode="decimal"
            step="any"
            required
            value={measure}
            onChange={(event) => {
              setMeasure(event.target.value)
              setResult(null)
              setError('')
            }}
            placeholder={
              unit === 'mm'
                ? method === 'diameter'
                  ? 'For example, 17.3'
                  : 'For example, 54.4'
                : method === 'diameter'
                  ? 'For example, 0.68'
                  : 'For example, 2.14'
            }
            aria-invalid={!!error}
            aria-describedby={error ? `${id}-error` : undefined}
          />
          <button className="button button-dark" type="submit">
            Find size <ArrowRight size={15} />
          </button>
        </div>
      </form>
      {error && (
        <p role="alert" id={`${id}-error`} className="field-error">
          {error}
        </p>
      )}
      {result && (
        <div className="fit-result" role="status">
          <span>Your nearest sample size</span>
          <strong>US {result.size}</strong>
          <p>{length(result.circumference)} inside circumference</p>
          {rememberControl}
          <button
            type="button"
            className="text-link"
            onClick={() => onSelect(result.size)}
          >
            Use size {result.size} <ArrowRight size={15} />
          </button>
        </div>
      )}
      <table className="size-table">
        <caption>US ring sizing reference</caption>
        <thead>
          <tr>
            <th scope="col">US size</th>
            <th scope="col">Circumference</th>
            <th scope="col">Inside diameter</th>
          </tr>
        </thead>
        <tbody>
          {ringGuide.map((size) => (
            <tr
              key={size.size}
              className={result?.size === size.size ? 'suggested' : ''}
            >
              <th scope="row">{size.size}</th>
              <td>{length(size.circumference)}</td>
              <td>{length(size.circumference / Math.PI)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

function NecklaceTool({ initialValue, onSelect, rememberControl }) {
  const [value, setValue] = useState(
    chainGuide.some((item) => item.size === initialValue)
      ? initialValue
      : '18 in'
  )
  const chosen = chainGuide.find((item) => item.size === value)
  return (
    <>
      <p>
        Explore how each length might sit. Your proportions, neckline and
        pendant can all change the drape.
      </p>
      <div className="chain-illustration">
        <svg
          viewBox="0 0 320 265"
          role="img"
          aria-label={`Illustration of a ${value} chain, ${chosen.title.toLowerCase()}. Not to scale.`}
        >
          <path
            d="M121 12v55c-5 20-29 28-57 39-25 10-44 25-53 50m188-144v55c5 20 29 28 57 39 25 10 44 25 53 50"
            fill="none"
            stroke="#b8afa1"
            strokeWidth="1.5"
          />
          <path
            d="M91 98c24 7 43 10 69 10s45-3 69-10"
            fill="none"
            stroke="#d2c8b8"
            strokeWidth="1"
          />
          {chainGuide.map((chain) => (
            <path
              key={chain.size}
              d={`M104 91Q115 ${chain.depth + 45} 160 ${chain.depth + 51}Q205 ${chain.depth + 45} 216 91`}
              fill="none"
              stroke={chain.size === value ? '#96713d' : '#d7cebf'}
              strokeWidth={chain.size === value ? 2.5 : 1}
              strokeDasharray={chain.size === value ? undefined : '3 5'}
            />
          ))}
          <circle
            cx="160"
            cy={chosen.depth + 52}
            r="4"
            fill="#c5a46d"
            stroke="#96713d"
            strokeWidth="1"
          />
        </svg>
        <span>Illustrative drape. Not a scale measurement.</span>
      </div>
      <div
        className="fit-length-choices"
        role="group"
        aria-label="Preview necklace length"
      >
        {chainGuide.map((chain) => (
          <button
            key={chain.size}
            type="button"
            className={chain.size === value ? 'selected' : ''}
            aria-pressed={chain.size === value}
            onClick={() => setValue(chain.size)}
          >
            <strong>{chain.size}</strong>
            <span>{chain.cm} cm</span>
          </button>
        ))}
      </div>
      <div className="fit-result necklace-fit-result">
        <div role="status">
          <h3>{chosen.title}</h3>
          <p>{chosen.description}</p>
        </div>
        {rememberControl}
        <button
          type="button"
          className="text-link"
          onClick={() => onSelect(value)}
        >
          Use {value} length <ArrowRight size={15} />
        </button>
      </div>
    </>
  )
}

function BraceletTool({ onSelect, rememberControl }) {
  const id = useId()
  const [unit, setUnit] = useState('cm')
  const [fit, setFit] = useState('comfortable')
  const [measure, setMeasure] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const unitChange = (next) => {
    if (measure && Number.isFinite(Number(measure)))
      setMeasure(
        String(
          Number(
            (
              (Number(measure) * (unit === 'in' ? 25.4 : 10)) /
              (next === 'in' ? 25.4 : 10)
            ).toFixed(3)
          )
        )
      )
    setUnit(next)
    setResult(null)
    setError('')
  }
  const calculate = (event) => {
    event.preventDefault()
    const recommendation = recommendBracelet(measure, unit, fit)
    setError(recommendation.error || '')
    setResult(recommendation.error ? null : recommendation)
  }
  return (
    <>
      <p>
        Measure around your wrist, just below the wrist bone. We add a little
        room for the fit you prefer.
      </p>
      <form onSubmit={calculate} noValidate>
        <div className="fit-method-fields">
          <label>
            Preferred fit
            <select
              aria-label="Preferred bracelet fit"
              value={fit}
              onChange={(event) => {
                setFit(event.target.value)
                setResult(null)
                setError('')
              }}
            >
              <option value="comfortable">Comfortable (+1 cm)</option>
              <option value="relaxed">Relaxed (+2 cm)</option>
            </select>
          </label>
          <label>
            Unit
            <select
              aria-label="Bracelet measurement unit"
              value={unit}
              onChange={(event) => unitChange(event.target.value)}
            >
              <option value="cm">Centimeters</option>
              <option value="in">Inches</option>
            </select>
          </label>
        </div>
        <label htmlFor={`${id}-measure`}>Wrist circumference ({unit})</label>
        <div className="measure-input">
          <input
            id={`${id}-measure`}
            type="number"
            inputMode="decimal"
            step="any"
            required
            value={measure}
            placeholder={unit === 'cm' ? 'For example, 16' : 'For example, 6.3'}
            onChange={(event) => {
              setMeasure(event.target.value)
              setResult(null)
              setError('')
            }}
            aria-invalid={!!error}
            aria-describedby={error ? `${id}-error` : undefined}
          />
          <button className="button button-dark" type="submit">
            Find size <ArrowRight size={15} />
          </button>
        </div>
      </form>
      {error && (
        <p role="alert" id={`${id}-error`} className="field-error">
          {error}
        </p>
      )}
      {result && (
        <div className="fit-result" role="status">
          <span>Your suggested sample size</span>
          <strong>{result.size}</strong>
          <p>Demo bracelet length: {result.length / 10} cm</p>
          {rememberControl}
          <button
            type="button"
            className="text-link"
            onClick={() => onSelect(result.size)}
          >
            Use {result.size} <ArrowRight size={15} />
          </button>
        </div>
      )}
      <table className="size-table">
        <caption>Sample bracelet lengths</caption>
        <thead>
          <tr>
            <th scope="col">Size</th>
            <th scope="col">Length</th>
            <th scope="col">Length in inches</th>
          </tr>
        </thead>
        <tbody>
          {braceletGuide.map((size) => (
            <tr
              key={size.size}
              className={result?.size === size.size ? 'suggested' : ''}
            >
              <th scope="row">{size.size}</th>
              <td>{size.length / 10} cm</td>
              <td>{(size.length / 25.4).toFixed(1)} in</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

function GuideContent({ group, selected, onSelect, onClose }) {
  const { fitPreferences, setFitPreference } = useStore()
  const [remember, setRemember] = useState(false)
  const saved = fitPreferences[group]
  const choose = (value) => {
    if (remember) setFitPreference(group, value)
    onSelect?.(value)
    onClose()
  }
  const rememberControl = (
    <label className="checkbox-label fit-remember">
      <input
        type="checkbox"
        checked={remember}
        onChange={(event) => setRemember(event.target.checked)}
      />{' '}
      Remember my guide size in this browser
    </label>
  )
  return (
    <>
      <div className="dialog-heading">
        <div>
          <p className="eyebrow">A LITTLE GUIDANCE / {group.toUpperCase()}</p>
          <h2>Find your fit.</h2>
        </div>
        <button
          className="icon-button"
          type="button"
          onClick={onClose}
          aria-label="Close size guide"
        >
          <X size={21} />
        </button>
      </div>
      <div className="size-guide-content">
        {saved && (
          <div className="fit-saved">
            <span>Saved guide: {displaySize(group, saved)}</span>
            <button
              className="underlined-button"
              onClick={() => setFitPreference(group, '')}
            >
              Forget saved size
            </button>
          </div>
        )}
        {group === 'Necklaces' ? (
          <NecklaceTool
            initialValue={selected || saved}
            onSelect={choose}
            rememberControl={rememberControl}
          />
        ) : group === 'Bracelets' ? (
          <BraceletTool onSelect={choose} rememberControl={rememberControl} />
        ) : (
          <RingTool onSelect={choose} rememberControl={rememberControl} />
        )}
        <p className="small-note fit-disclaimer">
          These are approximate guides for a fictional sample catalog, not
          professional measurements. Actual fit varies by design and body
          proportions. Ask a jeweler to confirm measurements before a real
          purchase.
        </p>
      </div>
    </>
  )
}

export default function SizeGuide({
  open,
  onClose,
  onSelect,
  group = 'Rings',
  selected,
}) {
  const safeGroup = fitGroups.includes(group) ? group : 'Rings'
  return (
    <Dialog
      open={open}
      onClose={onClose}
      label={guideTitles[safeGroup]}
      className="size-dialog"
    >
      <GuideContent
        key={safeGroup}
        group={safeGroup}
        selected={selected}
        onSelect={onSelect}
        onClose={onClose}
      />
    </Dialog>
  )
}

export function FittingTools() {
  const [group, setGroup] = useState('Rings')
  const [open, setOpen] = useState(false)
  const [result, setResult] = useState(null)
  const descriptions = {
    Rings: 'Measure a finger or a favorite ring.',
    Necklaces: 'Explore the length that feels like you.',
    Bracelets: 'Find a little room for a comfortable fit.',
  }
  return (
    <section className="fitting-tools">
      <p className="eyebrow">A PERSONAL STARTING POINT</p>
      <h2>A little guidance goes a long way.</h2>
      <p>Choose a piece type to explore our interactive sample guides.</p>
      <div className="fitting-tools-options">
        {fitGroups.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => {
              setGroup(item)
              setOpen(true)
            }}
          >
            <span>
              <strong>{item}</strong>
              <small>{descriptions[item]}</small>
            </span>
            <ArrowRight size={19} />
          </button>
        ))}
      </div>
      {result && (
        <div className="standalone-fit-result" role="status">
          <Check size={18} />
          <div>
            <p>
              Your {result.group.toLowerCase()} guide:{' '}
              <strong>{displaySize(result.group, result.value)}</strong>.
            </p>
            <Link to={`/shop?category=${result.group}`} className="text-link">
              Explore {result.group.toLowerCase()} <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      )}
      <SizeGuide
        open={open}
        group={group}
        onClose={() => setOpen(false)}
        onSelect={(value) => setResult({ group, value })}
      />
    </section>
  )
}
