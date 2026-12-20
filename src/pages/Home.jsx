import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { categories } from '../data/categories'
import { products } from '../data/products'
import { reviews } from '../data/reviews'
import { homepageJournalArticles } from '../data/articles'
import { useStore } from '../context/StoreContext'
import BrandMark from '../components/BrandMark'
import CollectionChapters from '../components/CollectionChapters'
import {
  Eyebrow,
  Newsletter,
  ProductGrid,
  ReviewsCarousel,
  SectionHeading,
  TextLink,
} from '../components/ShopComponents'

const reveal = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.65 },
}

export function HeroSection() {
  const reduce = useReducedMotion()
  return (
    <section className="campaign-hero" aria-label="GEMORA fine jewelry">
      <motion.div
        className="campaign-media"
        initial={reduce ? false : { scale: 1.045 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.8, ease: 'easeOut' }}
      >
        <picture>
          <source
            media="(max-width: 850px)"
            srcSet="/images/campaign-muse-mobile.jpg"
          />
          <img
            className="campaign-image"
            src="/images/campaign-muse.jpg"
            alt="Editorial portrait of delicate gold necklaces worn with ivory silk"
            fetchPriority="high"
          />
        </picture>
      </motion.div>
      <div className="campaign-content">
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.12 }}
        >
          <span className="campaign-brand">GEMORA</span>
          <p className="campaign-eyebrow">FINE JEWELRY, DEEPLY PERSONAL.</p>
          <h1>
            Jewelry That Tells
            <br />
            <em>Your Story.</em>
          </h1>
          <p className="campaign-description">
            Timeless pieces to celebrate your individuality and life's most
            beautiful moments.
          </p>
          <div className="campaign-actions">
            <Link to="/shop" className="button button-light">
              Explore collection <ArrowRight size={16} />
            </Link>
            <TextLink to="/story" light>
              Our story
            </TextLink>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
export function CategoryCard({ category, index }) {
  return (
    <motion.article
      {...reveal}
      transition={{ duration: 0.6, delay: index * 0.05 }}
      className="category-card"
    >
      <Link to={`/shop?category=${category.name}`} className="category-image">
        <img
          src={category.image}
          alt={category.imageAlt || `Explore ${category.name.toLowerCase()}`}
          loading="lazy"
        />
        <span className="category-image-link">
          Explore collection <ArrowRight size={15} />
        </span>
      </Link>
      <div className="category-caption">
        <div>
          <h3>
            <Link to={`/shop?category=${category.name}`}>{category.name}</Link>
          </h3>
          <p>{category.note}</p>
        </div>
        <Link
          to={`/shop?category=${category.name}`}
          aria-label={`Shop ${category.name}`}
        >
          <ArrowRight size={19} strokeWidth={1.2} />
        </Link>
      </div>
    </motion.article>
  )
}
export function CollectionCard({ collection, index }) {
  return (
    <motion.article
      {...reveal}
      transition={{ duration: 0.6, delay: Math.min(index, 2) * 0.07 }}
      className="collection-card"
    >
      <Link to={`/collections/${collection.slug}`} className="collection-image">
        <img
          src={collection.image}
          alt={`${collection.short} jewelry collection`}
          loading="lazy"
        />
      </Link>
      <div className="collection-caption">
        <p className="eyebrow">{collection.label}</p>
        <h3>
          <Link to={`/collections/${collection.slug}`}>{collection.short}</Link>
        </h3>
        <TextLink to={`/collections/${collection.slug}`}>
          Discover the collection
        </TextLink>
      </div>
    </motion.article>
  )
}
export default function Home() {
  const { setGiftFinderOpen } = useStore()
  return (
    <div className="home-editorial">
      <HeroSection />
      <section className="home-intro">
        <motion.div {...reveal}>
          <BrandMark />
          <Eyebrow>MEANING IN THE LITTLE THINGS</Eyebrow>
          <h2>
            Little treasures.
            <br className="mobile-break" /> <em>Lasting stories.</em>
          </h2>
          <p>
            For the days you will remember, and the everyday you make your own.
          </p>
        </motion.div>
      </section>
      <section id="categories" className="section-shell category-section">
        <SectionHeading
          eyebrow="FIND YOUR FOREVER"
          title="A world of little wonders"
          link="/shop"
          linkLabel="All jewelry"
        />
        <div className="category-grid">
          {categories.map((category, index) => (
            <CategoryCard
              key={category.name}
              category={category}
              index={index}
            />
          ))}
        </div>
      </section>
      <section className="section-shell bestsellers">
        <SectionHeading
          eyebrow="THE SIGNATURE PIECES"
          title="Forever starts with a favorite."
          description="Our most-loved silhouettes, thoughtfully brought together."
          link="/shop?sort=popular"
          linkLabel="Explore the edit"
        />
        <ProductGrid items={products.slice(0, 8)} showCompare />
      </section>
      <CollectionChapters />
      <section className="feature-section feature-nocturne">
        <div className="feature-image">
          <img
            src="/images/celeste-shadow.jpg"
            alt="A gold solitaire ring styled in warm shadow, an editorial illustration"
            loading="lazy"
          />
        </div>
        <motion.div {...reveal} className="feature-copy">
          <Eyebrow light>THE CELESTE RING</Eyebrow>
          <h2>
            Made to Be
            <br />
            <em>Remembered.</em>
          </h2>
          <p>
            A simple silhouette. A little light. A piece imagined for every
            beautiful moment worth holding close.
          </p>
          <p className="feature-product-meta">
            14k gold / Diamond detail / $680
          </p>
          <TextLink to="/product/celeste-diamond-ring" light>
            Discover the piece
          </TextLink>
          <Link
            className="feature-secondary-link"
            to="/studio?product=celeste-diamond-ring"
          >
            Or make it your own
          </Link>
        </motion.div>
      </section>
      <section className="gifting-section gift-editorial">
        <div className="gifting-image">
          <img
            src="/images/pearls.jpg"
            alt="Pearls and fine gold details arranged on stone"
            loading="lazy"
          />
        </div>
        <motion.div {...reveal} className="gifting-copy">
          <Eyebrow>A LITTLE THOUGHT GOES A LONG WAY</Eyebrow>
          <h2>
            Some things
            <br />
            <em>say everything.</em>
          </h2>
          <p>
            A birthday. A promise. A simple thank you. Find a piece that feels
            as personal as the reason behind it.
          </p>
          <button
            className="button button-dark"
            onClick={() => setGiftFinderOpen(true)}
          >
            Find their perfect gift <ArrowRight size={16} />
          </button>
          <div className="gift-links">
            {[
              'Birthday Gifts',
              'Anniversary Gifts',
              'Wedding Gifts',
              'Just Because',
            ].map((occasion) => (
              <Link
                key={occasion}
                to={`/gifting?occasion=${encodeURIComponent(occasion)}`}
              >
                {occasion}
                <ArrowRight size={14} />
              </Link>
            ))}
          </div>
        </motion.div>
      </section>
      <section className="atelier-editorial">
        <div className="atelier-editorial-image">
          <img
            src="/images/atelier-hands.jpg"
            alt="A jewelry artisan at a workbench, illustrating our craft inspiration"
            loading="lazy"
          />
        </div>
        <motion.div {...reveal} className="atelier-editorial-copy">
          <Eyebrow light>THE GEMORA PHILOSOPHY</Eyebrow>
          <h2>
            Beauty in
            <br />
            <em>Every Detail.</em>
          </h2>
          <p>
            Our fictional house is inspired by the quiet art of making: a
            considered curve, a warm reflection, a detail that means something
            only to you.
          </p>
          <TextLink to="/story" light>
            Inside our world
          </TextLink>
        </motion.div>
      </section>
      <section className="section-shell reviews-section">
        <div className="reviews-title">
          <Eyebrow>WORDS TO TREASURE</Eyebrow>
          <h2>Beautiful things, beautifully felt.</h2>
          <p>Fictional customer notes, presented as demonstration content.</p>
        </div>
        <ReviewsCarousel reviews={reviews} />
      </section>
      <section className="journal-preview">
        <div className="section-shell">
          <SectionHeading
            eyebrow="THE GEMORA JOURNAL"
            title="A little inspiration to keep."
            link="/journal"
            linkLabel="Read the journal"
          />
          <div className="journal-preview-grid">
            {homepageJournalArticles.map((article) => (
              <article key={article.slug} className="journal-preview-story">
                <Link to={`/journal/${article.slug}`}>
                  <img
                    src={article.image}
                    alt={article.imageAlt}
                    loading="lazy"
                  />
                </Link>
                <Eyebrow>{article.category}</Eyebrow>
                <h3>
                  <Link to={`/journal/${article.slug}`}>{article.title}</Link>
                </h3>
                <TextLink to={`/journal/${article.slug}`}>
                  Read the story
                </TextLink>
              </article>
            ))}
          </div>
        </div>
      </section>
      <Newsletter />
    </div>
  )
}
