import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Check, Copy, Feather } from 'lucide-react'
import { articleCategories, articles, featuredArticle } from '../data/articles'
import {
  articleProducts,
  relatedArticles,
  searchArticles,
} from '../utils/journal'
import { products } from '../data/products'
import {
  Eyebrow,
  EmptyState,
  FAQAccordion,
  GoldRule,
  Newsletter,
  ProductGrid,
  SectionHeading,
  TextLink,
} from '../components/ShopComponents'
import { useStore } from '../context/StoreContext'
import { FittingTools } from '../components/SizeGuide'

const reveal = {
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.7 },
}

export function Story() {
  return (
    <>
      <section
        className="story-hero"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(37,30,27,.76), rgba(37,30,27,.12)), url('/images/atelier.jpg')`,
        }}
      >
        <div>
          <Eyebrow light>THE GEMORA STORY</Eyebrow>
          <h1>
            A little beauty,
            <br />
            <em>every day.</em>
          </h1>
          <p>
            Jewelry holds our memories, marks our moments, and tells the world a
            little about who we are.
          </p>
          <a href="#manifesto" className="button button-light">
            Our philosophy <ArrowRight size={16} />
          </a>
        </div>
      </section>
      <section id="manifesto" className="story-manifesto">
        <Eyebrow>AN IMAGINED HOUSE, A TIMELESS IDEA</Eyebrow>
        <h2>
          Beauty in every detail.
          <br />
          <em>Meaning in every moment.</em>
        </h2>
        <p>
          GEMORA is a fictional jewelry house built around a simple idea: the
          pieces we keep closest should feel like a part of us. This editable
          brand story celebrates quiet beauty, personal expression and
          considered design.
        </p>
      </section>
      <section className="story-split">
        <img
          src="/images/atelier-hands.jpg"
          alt="Jewelry craftsmanship, shown as editorial inspiration"
          loading="lazy"
        />
        <div>
          <Eyebrow>CRAFTSMANSHIP & DESIGN</Eyebrow>
          <h2>Made with intention.</h2>
          <p>
            Our imagined collections begin with the details: the curve of a
            band, the warmth of gold, the way a stone catches the light. Each
            design is an invitation to notice the extraordinary in the everyday.
          </p>
          <p>
            Art, architecture, and the beauty of natural forms inspire our point
            of view. The photography illustrates that inspiration, rather than a
            real GEMORA workshop.
          </p>
          <TextLink to="/studio">Explore the design studio</TextLink>
        </div>
      </section>
      <section className="story-values">
        <div>
          <Eyebrow>OUR MATERIALS</Eyebrow>
          <h2>Considered by design.</h2>
          <p>
            Our sample catalog explores gold tones, diamond details and pearls.
            All material descriptions are editable demonstrations, not claims
            about sourcing, certification or physical products.
          </p>
        </div>
        <div>
          <Eyebrow>OUR VALUES</Eyebrow>
          <h2>Personal, before anything.</h2>
          <p>
            We believe the most beautiful piece is the one that means something
            to you. Our fictional brand values simplicity, individuality and
            designs that feel relevant beyond a single season.
          </p>
        </div>
      </section>
      <section className="story-gallery">
        <img
          src="/images/earring-pearl.jpg"
          alt="A pearl earring in soft light"
          loading="lazy"
        />
        <img
          src="/images/hero.jpg"
          alt="Gold pendant on soft silk"
          loading="lazy"
        />
        <img
          src="/images/portrait-pearl.jpg"
          alt="A model wearing pearl jewelry"
          loading="lazy"
        />
      </section>
      <section className="story-final">
        <Eyebrow>YOUR STORY CONTINUES</Eyebrow>
        <h2>Find the pieces that feel like you.</h2>
        <Link to="/shop" className="button button-dark">
          Explore the collection <ArrowRight size={16} />
        </Link>
      </section>
      <Newsletter />
    </>
  )
}

export function ArticleCard({ article }) {
  return (
    <article className="article-card">
      <Link
        id={`journal-story-${article.slug}`}
        className="article-image"
        to={`/journal/${article.slug}`}
        aria-label={`Read ${article.title}`}
      >
        <img src={article.image} alt={article.imageAlt} loading="lazy" />
      </Link>
      <p className="eyebrow">
        {article.category} / {article.read}
      </p>
      <h3>
        <Link to={`/journal/${article.slug}`}>{article.title}</Link>
      </h3>
      <p>{article.excerpt}</p>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <TextLink to={`/journal/${article.slug}`}>Read the story</TextLink>
        <time
          dateTime={article.publishedAt}
          style={{ fontSize: 9.5, color: '#655f58' }}
        >
          {article.date}
        </time>
      </div>
    </article>
  )
}

export function Journal() {
  const [params, setParams] = useSearchParams()
  const category = articleCategories.includes(params.get('category'))
    ? params.get('category')
    : 'All'
  const query = params.get('q') || ''
  const filtered = useMemo(
    () => searchArticles(articles, category, query),
    [category, query]
  )
  const requested = Number(params.get('shown'))
  const visibleCount = Math.min(
    filtered.length,
    Math.max(12, Number.isFinite(requested) ? Math.floor(requested) : 12)
  )
  const focusNext = useRef(null)
  const updateFilter = (key, value) => {
    const next = new URLSearchParams(window.location.search)
    if (!value || value === 'All') next.delete(key)
    else next.set(key, value)
    next.delete('shown')
    setParams(next, { replace: key === 'q' })
  }
  const showMore = () => {
    focusNext.current = filtered[visibleCount]?.slug || null
    const next = new URLSearchParams(window.location.search)
    next.set('shown', String(Math.min(filtered.length, visibleCount + 12)))
    setParams(next, { replace: true })
  }
  useEffect(() => {
    if (!focusNext.current) return
    const slug = focusNext.current
    focusNext.current = null
    const frame = requestAnimationFrame(() =>
      document.getElementById(`journal-story-${slug}`)?.focus()
    )
    return () => cancelAnimationFrame(frame)
  }, [visibleCount])
  return (
    <>
      <section className="journal-cover" aria-label="The GEMORA journal">
        <img
          className="journal-cover-image"
          src={featuredArticle.image}
          alt={featuredArticle.imageAlt}
          fetchPriority="high"
        />
        <div className="journal-cover-shade" />
        <motion.div
          className="section-shell journal-cover-content"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <div className="journal-cover-brand">
            GEMORA<span>THE JOURNAL</span>
          </div>
          <h1>{featuredArticle.title}</h1>
          <p>{featuredArticle.excerpt}</p>
          <Link
            className="journal-feature button button-light"
            to={`/journal/${featuredArticle.slug}`}
          >
            Read the story <ArrowRight size={16} />
          </Link>
        </motion.div>
      </section>
      <section className="section-shell journal-section">
        <SectionHeading
          eyebrow="A LITTLE INSPIRATION"
          title="Stories worth keeping."
          description="On jewelry, personal expression, and the beauty of the everyday."
        />
        <div className="journal-toolbar">
          <div
            className="journal-categories"
            role="group"
            aria-label="Filter stories by category"
          >
            {articleCategories.map((item) => (
              <button
                key={item}
                className={category === item ? 'active' : ''}
                aria-pressed={category === item}
                onClick={() => updateFilter('category', item)}
              >
                {item}
              </button>
            ))}
          </div>
          <label>
            <span className="sr-only">Search stories</span>
            <input
              placeholder="Search stories"
              value={query}
              onChange={(event) => updateFilter('q', event.target.value)}
            />
          </label>
        </div>
        <p className="small-note journal-results-count" role="status">
          {filtered.length
            ? `Showing ${visibleCount} of ${filtered.length}`
            : 'No matching'}{' '}
          {filtered.length === 1 ? 'story' : 'stories'}
        </p>
        {filtered.length ? (
          <div className="article-grid">
            {filtered.slice(0, visibleCount).map((article) => (
              <ArticleCard key={article.slug} article={article} />
            ))}
          </div>
        ) : (
          <div className="no-results">
            <h2>No stories found.</h2>
            <p>Try a different search or category.</p>
            <button className="underlined-button" onClick={() => setParams({})}>
              Clear filters
            </button>
          </div>
        )}
        {visibleCount < filtered.length && (
          <div className="journal-load-more">
            <p>{filtered.length - visibleCount} more stories to discover.</p>
            <button
              className="button button-outline"
              type="button"
              onClick={showMore}
            >
              Show more stories <ArrowRight size={15} />
            </button>
          </div>
        )}
      </section>
      <Newsletter />
    </>
  )
}

export function ArticleDetail() {
  const { slug } = useParams()
  const { notify } = useStore()
  const [copied, setCopied] = useState(false)
  const article = articles.find((item) => item.slug === slug)
  if (!article)
    return (
      <EmptyState
        title="Story not found"
        text="There are more stories waiting in the journal."
        to="/journal"
        action="Explore the journal"
      />
    )
  const related = relatedArticles(article, articles)
  const picks = articleProducts(article, products)
  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      notify('Story link copied', article.title)
    } catch {
      notify('Copy this page URL to share')
    }
  }
  return (
    <>
      <article className="article-detail">
        <div className="article-detail-heading">
          <Eyebrow>
            {article.category} / {article.read}
          </Eyebrow>
          <h1>{article.title}</h1>
          <p>{article.excerpt}</p>
          <span>
            WORDS BY {article.author.toUpperCase()} ·{' '}
            <time dateTime={article.publishedAt}>
              {article.date?.toUpperCase()}
            </time>
          </span>
        </div>
        <img
          className="article-detail-hero"
          src={article.image}
          alt={article.imageAlt}
        />
        <div className="article-body">
          {article.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {article.sections.map((section) => (
            <section
              className="article-copy-section"
              key={section.id}
              aria-labelledby={`${article.slug}-${section.id}`}
            >
              <h2 id={`${article.slug}-${section.id}`}>{section.title}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </section>
          ))}
          <div className="article-share">
            <span>Share this story</span>
            <button
              className="underlined-button"
              onClick={share}
              style={{ display: 'inline-flex', gap: 7, alignItems: 'center' }}
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? 'Copied' : 'Copy link'}
            </button>
          </div>
          <div className="author-card">
            <Feather size={20} strokeWidth={1.3} />
            <div>
              <strong>{article.author}</strong>
              <p>
                Notes on jewelry and thoughtful living from the GEMORA studio.
                Sample editorial content.
              </p>
            </div>
            <style>{`.author-card{display:flex;gap:16px;border:1px solid #e8e4dd;background:#faf8f4;padding:22px;margin-top:30px}.author-card strong{font-size:11px;letter-spacing:.06em}.author-card p{font-size:10.5px!important;color:#655f58!important;margin:6px 0 0!important}.author-card p::first-letter{font-size:inherit!important;float:none!important;padding:0!important;color:inherit!important}`}</style>
          </div>
          <div style={{ marginTop: 22 }}>
            <TextLink to="/shop">Discover the collection</TextLink>
          </div>
        </div>
      </article>
      <section className="section-shell" style={{ paddingBottom: 90 }}>
        <SectionHeading
          eyebrow="WEAR THE STORY"
          title="Pieces from this chapter"
          link="/shop"
          linkLabel="Shop all"
        />
        <ProductGrid items={picks} />
      </section>
      <section className="section-shell related-articles">
        <SectionHeading
          eyebrow="A LITTLE MORE TO READ"
          title="More from the journal"
          link="/journal"
          linkLabel="View all stories"
        />
        <div className="article-grid">
          {related.map((item) => (
            <ArticleCard key={item.slug} article={item} />
          ))}
        </div>
      </section>
    </>
  )
}

const faqGroups = [
  {
    title: 'ABOUT GEMORA',
    items: [
      {
        question: 'Is GEMORA a real jewelry store?',
        answer:
          'GEMORA is a fictional storefront template by PixelCoderStudio. Products, reviews, delivery information and prices are demonstration content.',
      },
      {
        question: 'Where is my information stored?',
        answer:
          'Wishlist, bag, preferences and demo orders are stored in this browser using LocalStorage. You can clear them anytime in your browser settings.',
      },
    ],
  },
  {
    title: 'ORDERS & DEMO',
    items: [
      {
        question: 'Can I place a real order?',
        answer:
          'No. Checkout is a local, payment-free simulation. No real order is placed, no payment is taken and no items are shipped.',
      },
      {
        question: 'What are the demo coupon codes?',
        answer:
          'Use GEMORA10 for 10% off or WELCOME25 for $25 off. They apply instantly in your bag and checkout.',
      },
      {
        question: 'Can I personalize a piece?',
        answer:
          'Our customization studio demonstrates selectable options and sample price adjustments. It does not produce a real custom piece or 3D rendering.',
      },
    ],
  },
  {
    title: 'JEWELRY GUIDANCE',
    items: [
      {
        question: 'How do I find my ring size?',
        answer:
          'Visit our size guide for a sample sizing reference. For an actual purchase, consult a professional jeweler for the most accurate fit.',
      },
      {
        question: 'How should I care for my jewelry?',
        answer:
          'Store each piece separately, avoid moisture and chemicals, and gently clean with a soft dry cloth. Visit our care guide for more.',
      },
    ],
  },
]

const infoPages = {
  shipping: {
    eyebrow: 'CUSTOMER CARE',
    title: 'Shipping information.',
    intro: 'Everything you need to know about our sample delivery options.',
    sections: [
      [
        'Standard delivery',
        'In this demonstration, standard delivery is shown as $8, or complimentary on a subtotal of $250 or more. The sample estimate is 5-7 business days.',
      ],
      [
        'Express delivery',
        'Express delivery is shown at $22 with a sample estimate of 2-3 business days, in signature packaging.',
      ],
      [
        'Tracking & packaging',
        'A real boutique would include tracking and insurance details here. This template includes sample gift packaging options; no packaging is physically provided.',
      ],
      [
        'A note on this template',
        'GEMORA is a fictional storefront. No orders are fulfilled or shipped. Replace this content with your own policies before launch.',
      ],
    ],
  },
  returns: {
    eyebrow: 'CUSTOMER CARE',
    title: 'Returns & exchanges.',
    intro: 'A considered approach to finding the right piece.',
    sections: [
      [
        'Our sample policy',
        'This fictional template illustrates a 30-day return window with complimentary return shipping over $250. It does not sell physical products or accept returns.',
      ],
      [
        'Exchanges',
        'Ring sizes and chain lengths can be exchanged within the sample window — a real boutique would detail the process here.',
      ],
      [
        'Need a little help?',
        'For questions about this demo, explore our frequently asked questions or use the contact form.',
      ],
    ],
  },
  care: {
    eyebrow: 'A LITTLE CARE GOES A LONG WAY',
    title: 'Jewelry care guide.',
    intro: 'A few simple rituals for the pieces you love most.',
    sections: [
      [
        'Wear with care',
        'Remove jewelry before swimming, exercising or applying lotions and fragrance. This helps protect delicate finishes.',
      ],
      [
        'Keep it beautiful',
        'Gently wipe pieces with a soft, dry cloth after wearing. Avoid abrasive cleaners and harsh chemicals. Pearls especially love a soft touch.',
      ],
      [
        'A place to rest',
        'Store each piece separately in a soft pouch or lined box to help prevent scratches and tangling.',
      ],
      [
        'Professional care',
        'For valuable jewelry, visit a professional jeweler yearly for inspection and cleaning. This guidance is illustrative only.',
      ],
    ],
  },
  'size-guide': {
    eyebrow: 'THE PERFECT FIT',
    title: 'Find your fit.',
    intro: 'A simple starting point for choosing your size.',
    sections: [
      [
        'Ring sizes',
        'Our demo ring sizes use US sizing from 5 to 9. Approximate inside circumferences: size 5 — 49.3 mm, 6 — 51.9 mm, 7 — 54.4 mm, 8 — 57.0 mm, 9 — 59.5 mm.',
      ],
      [
        'How to measure',
        'Wrap a soft strip around your finger, mark where it overlaps, and compare against a sizing chart. Measure at the end of the day when fingers are warm.',
      ],
      [
        'Necklace lengths',
        'A 16-inch chain sits close to the collarbone, an 18-inch chain falls just below it, and a 20-inch chain offers a slightly longer drape.',
      ],
      [
        'Bracelet sizes',
        'Our sample studio offers small, medium and large. For a real purchase, measure your wrist and consult the specific product measurements.',
      ],
    ],
  },
}

export function InfoPage({ page }) {
  const data = infoPages[page]
  return (
    <>
      <div className="page-hero-band">
        <Eyebrow light>{data.eyebrow}</Eyebrow>
        <h1>{data.title}</h1>
        <p>{data.intro}</p>
      </div>
      <section className="section-shell info-page">
        <div className="info-layout">
          <nav className="info-nav">
            <span>HOW CAN WE HELP?</span>
            {[
              ['Frequently asked questions', '/faq'],
              ['Shipping', '/shipping'],
              ['Returns', '/returns'],
              ['Jewelry care', '/care'],
              ['Size guide', '/size-guide'],
              ['Contact us', '/contact'],
            ].map(([label, to]) => (
              <Link key={label} to={to}>
                {label}
                <ArrowRight size={14} />
              </Link>
            ))}
          </nav>
          <div className="info-content">
            {page === 'size-guide' && <FittingTools />}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {data.sections.map(([title, text], i) => (
                <section key={title}>
                  <span className="eyebrow">0{i + 1}</span>
                  <h2>{title}</h2>
                  <p>{text}</p>
                </section>
              ))}
              <TextLink to="/contact">Contact customer care</TextLink>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  )
}
export function FAQ() {
  return (
    <>
      <div className="page-hero-band">
        <Eyebrow light>CUSTOMER CARE</Eyebrow>
        <h1>Here to help.</h1>
        <p>Thoughtful answers to the questions we hear most.</p>
      </div>
      <section className="section-shell info-page">
        <div className="faq-page-content">
          {faqGroups.map((g) => (
            <div key={g.title} style={{ marginBottom: 40 }}>
              <Eyebrow>{g.title}</Eyebrow>
              <div style={{ height: 12 }} />
              <FAQAccordion items={g.items} />
            </div>
          ))}
          <p>Still have a question?</p>
          <TextLink to="/contact">Get in touch</TextLink>
        </div>
      </section>
    </>
  )
}

export function Contact() {
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const change = (key) => (event) => {
    setError('')
    setForm({ ...form, [key]: event.target.value })
  }
  const submit = (event) => {
    event.preventDefault()
    if (form.name.trim().length < 2 || form.message.trim().length < 10) {
      setError(
        'Please enter your name and a message of at least 10 characters.'
      )
      return
    }
    setSent(true)
  }
  return (
    <>
      <div className="page-intro">
        <Eyebrow>A CONVERSATION STARTS HERE</Eyebrow>
        <h1>Let us talk.</h1>
        <p>Questions, thoughtful advice, or simply a hello.</p>
      </div>
      <section className="section-shell info-page">
        <div className="contact-layout">
          <div>
            <h2>A little guidance.</h2>
            <p>
              From finding your fit to choosing a meaningful gift, our customer
              care pages are here to help you explore.
            </p>
            <p>
              This is a demonstration contact form. Your note stays on this page
              and is not sent to anyone.
            </p>
            <TextLink to="/faq">Read our questions & answers</TextLink>
            <div className="contact-editorial">
              <img
                src="/images/pendant.jpg"
                alt="A gold necklace resting on silk"
                loading="lazy"
              />
            </div>
          </div>
          {sent ? (
            <div className="contact-success" role="status">
              <Check size={28} />
              <h2>Thank you for your note.</h2>
              <p>
                Your form was completed successfully,{' '}
                {form.name.trim().split(' ')[0]}. No message was sent in this
                local demonstration.
              </p>
              <button
                className="underlined-button"
                onClick={() => {
                  setSent(false)
                  setForm({ name: '', email: '', subject: '', message: '' })
                }}
              >
                Write another message
              </button>
            </div>
          ) : (
            <form onSubmit={submit}>
              <div className="form-grid">
                <label>
                  Name
                  <input
                    required
                    minLength="2"
                    autoComplete="name"
                    value={form.name}
                    onChange={change('name')}
                  />
                </label>
                <label>
                  Email
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={form.email}
                    onChange={change('email')}
                  />
                </label>
                <label className="form-full">
                  Subject
                  <select
                    required
                    aria-label="Subject"
                    value={form.subject}
                    onChange={change('subject')}
                  >
                    <option value="" disabled>
                      Select a subject
                    </option>
                    <option>Product question</option>
                    <option>Gifting</option>
                    <option>Order demonstration</option>
                    <option>Something else</option>
                  </select>
                </label>
                <label className="form-full">
                  Message
                  <textarea
                    required
                    minLength="10"
                    maxLength="1500"
                    rows="6"
                    value={form.message}
                    onChange={change('message')}
                  />
                  <small className="small-note">
                    {form.message.length}/1500 characters
                  </small>
                </label>
              </div>
              {error && (
                <p className="field-error" role="alert">
                  {error}
                </p>
              )}
              <button className="button button-dark">
                Send demo message <ArrowRight size={16} />
              </button>
            </form>
          )}
        </div>
      </section>
    </>
  )
}
