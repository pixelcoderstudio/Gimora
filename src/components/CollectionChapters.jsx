import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { collections } from '../data/collections'
import { Eyebrow, SectionHeading, TextLink } from './ShopComponents'

const chapters = ['golden-edit', 'diamond-dreams', 'modern-heirlooms']
  .map((slug) => collections.find((collection) => collection.slug === slug))
  .filter(Boolean)

export default function CollectionChapters() {
  const [active, setActive] = useState(0)
  const [compact, setCompact] = useState(
    () => window.matchMedia('(max-width: 700px)').matches
  )
  const refs = useRef([])
  const section = useRef(null)
  const nearViewport = useInView(section, { once: true, margin: '250px' })
  const reduce = useReducedMotion()
  const id = useId()
  useEffect(() => {
    const query = window.matchMedia('(max-width: 700px)')
    const update = () => setCompact(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  const onKeyDown = (event, index) => {
    const previous = compact ? 'ArrowLeft' : 'ArrowUp'
    const next = compact ? 'ArrowRight' : 'ArrowDown'
    let selected = index
    if (event.key === previous)
      selected = (index + chapters.length - 1) % chapters.length
    else if (event.key === next) selected = (index + 1) % chapters.length
    else if (event.key === 'Home') selected = 0
    else if (event.key === 'End') selected = chapters.length - 1
    else return
    event.preventDefault()
    setActive(selected)
    refs.current[selected]?.focus()
  }
  if (!chapters.length) return null
  return (
    <section className="signature-section signature-chapters" ref={section}>
      <div className="section-shell">
        <SectionHeading
          eyebrow="COLLECTIONS, WITH CHARACTER"
          title="Every story has its own light."
          link="/collections"
          linkLabel="All collections"
        />
        <div className="chapter-layout">
          <div className="chapter-selector">
            <p className="chapter-introduction">
              Three expressions of GEMORA.
              <br /> One that feels like you.
            </p>
            <div
              className="chapter-tabs"
              role="tablist"
              aria-label="Signature collections"
              aria-orientation={compact ? 'horizontal' : 'vertical'}
            >
              {chapters.map((collection, index) => (
                <button
                  key={collection.slug}
                  ref={(node) => {
                    refs.current[index] = node
                  }}
                  type="button"
                  role="tab"
                  id={`${id}-tab-${index}`}
                  aria-controls={`${id}-panel-${index}`}
                  aria-selected={active === index}
                  aria-label={collection.short}
                  tabIndex={active === index ? 0 : -1}
                  onFocus={() => setActive(index)}
                  onClick={() => setActive(index)}
                  onKeyDown={(event) => onKeyDown(event, index)}
                  className={active === index ? 'is-selected' : ''}
                >
                  <span className="chapter-index" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="chapter-name">{collection.short}</span>
                  <ArrowRight size={19} strokeWidth={1.2} aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
          <div className="chapter-panels">
            {chapters.map((collection, index) => (
              <div
                key={collection.slug}
                role="tabpanel"
                id={`${id}-panel-${index}`}
                aria-labelledby={`${id}-tab-${index}`}
                hidden={active !== index}
                tabIndex={0}
                className="collection-chapter-panel"
              >
                <Link
                  className="chapter-image-link"
                  to={`/collections/${collection.slug}`}
                  aria-label={`Explore ${collection.short}`}
                >
                  <motion.img
                    src={collection.image}
                    alt={`${collection.short} editorial jewelry composition`}
                    loading={nearViewport ? 'eager' : 'lazy'}
                    initial={false}
                    animate={{
                      opacity: active === index ? 1 : 0,
                      scale: active === index || reduce ? 1 : 1.025,
                    }}
                    transition={{ duration: reduce ? 0.1 : 0.5 }}
                  />
                </Link>
                <div className="chapter-caption">
                  <div>
                    <Eyebrow>{collection.label}</Eyebrow>
                    <p>{collection.description}</p>
                  </div>
                  <TextLink to={`/collections/${collection.slug}`}>
                    Discover collection
                  </TextLink>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
