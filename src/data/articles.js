import { authors } from './authors.js'
import { journalExpansion } from './journalExpansion.js'

const entries = [
  [
    'The beauty of a jewelry wardrobe',
    'Styling Guides',
    'A thoughtful approach to the pieces you wear every day.',
    '/images/editorial.jpg',
    'Dec 10, 2026',
  ],
  [
    'How to layer necklaces, beautifully',
    'Styling Guides',
    'A few simple ways to make your layers feel like you.',
    '/images/hero.jpg',
    'Dec 4, 2026',
  ],
  [
    'A little guide to lasting shine',
    'Jewelry Care',
    'The small rituals that help keep favorite pieces looking their best.',
    '/images/atelier-hands.jpg',
    'Nov 28, 2026',
  ],
  [
    'A gift for every kind of love',
    'Gift Inspiration',
    'Meaningful ideas for the people who mean the most.',
    '/images/gift-boxes.jpg',
    'Nov 20, 2026',
  ],
  [
    'The enduring allure of diamonds',
    'Fine Jewelry',
    'A closer look at the details that make a diamond shine.',
    '/images/ring-marble.jpg',
    'Nov 14, 2026',
  ],
  [
    'Something beautiful for your day',
    'Wedding Jewelry',
    'Considered finishing touches for your celebration and beyond.',
    '/images/wedding-rings.jpg',
    'Nov 8, 2026',
  ],
  [
    'The art of the everyday hoop',
    'Jewelry Trends',
    'Why a beautiful pair of hoops always feels right.',
    '/images/muse.jpg',
    'Oct 30, 2026',
  ],
  [
    'Finding your signature stack',
    'Styling Guides',
    'Mix textures and proportions to tell your own story.',
    '/images/gold-rings.jpg',
    'Oct 24, 2026',
  ],
  [
    'How to store your jewelry',
    'Jewelry Care',
    'Give your most-loved pieces a little room to rest.',
    '/images/rings.jpg',
    'Oct 18, 2026',
  ],
  [
    'The anniversary edit',
    'Gift Inspiration',
    'Celebrate the years and all the little moments in between.',
    '/images/aura-bracelet.jpg',
    'Oct 11, 2026',
  ],
  [
    'A note on gold tones',
    'Fine Jewelry',
    'Discover the warmth and character of each precious hue.',
    '/images/pendant.jpg',
    'Oct 4, 2026',
  ],
  [
    'A modern approach to bridal style',
    'Wedding Jewelry',
    'Personal details for a day that is unmistakably yours.',
    '/images/diamond-necklace.jpg',
    'Sep 27, 2026',
  ],
  [
    'Pearls, reimagined',
    'Jewelry Trends',
    'A fresh perspective on a forever favorite.',
    '/images/portrait-pearl.jpg',
    'Sep 20, 2026',
  ],
  [
    'The thoughtful birthday gift',
    'Gift Inspiration',
    'A little inspiration for celebrating someone wonderfully individual.',
    '/images/pearls.jpg',
    'Sep 13, 2026',
  ],
  [
    'From morning light to evening',
    'Styling Guides',
    'Versatile pieces and simple changes for wherever the day leads.',
    '/images/model.jpg',
    'Sep 6, 2026',
  ],
  [
    'Inside the atelier: how a ring is born',
    'Fine Jewelry',
    'From first sketch to final polish — a quiet look at our craft.',
    '/images/atelier.jpg',
    'Aug 30, 2026',
  ],
]

const originalArticles = entries.map(
  ([title, category, excerpt, image, date], index) => ({
    slug: title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, ''),
    title,
    category,
    excerpt,
    image,
    date,
    author: authors[index % authors.length],
    publishedAt: new Date(`${date} 12:00:00 UTC`).toISOString().slice(0, 10),
    featured: false,
    body: [
      `${excerpt} At GEMORA, we believe the most memorable pieces are the ones that feel entirely personal: considered, effortless and full of meaning.`,
      'Start with what you love. A delicate chain, a sculptural hoop or a ring with a little sparkle can become the foundation of a look that is uniquely yours. There are no rules, only details that make you feel at home in your own style.',
      'Consider proportion first: a fine chain asks for a petite pendant, while a bold neckline welcomes something with more presence. When in doubt, try the piece in daylight — true character always reveals itself in natural light.',
      'Take your time, experiment with proportions and choose pieces that you will want to return to. The most beautiful stories are often told in the smallest details.',
    ],
  })
)

export const articleCategories = [
  'All',
  'Jewelry Trends',
  'Styling Guides',
  'Jewelry Care',
  'Gift Inspiration',
  'Fine Jewelry',
  'Wedding Jewelry',
]

export const articles = [...journalExpansion, ...originalArticles]
  .map((article, index) => {
    const sections = (article.sections || []).map((section, sectionIndex) => ({
      ...section,
      id: `section-${sectionIndex + 1}`,
    }))
    const content = [
      ...article.body,
      ...sections.flatMap((section) => [section.title, ...section.paragraphs]),
    ].join(' ')
    const wordCount = content.trim().split(/\s+/).length
    const readingMinutes = Math.max(1, Math.ceil(wordCount / 220))
    return {
      ...article,
      sections,
      topics: article.topics || [],
      author: article.author || authors[index % authors.length],
      date: new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(new Date(`${article.publishedAt}T12:00:00Z`)),
      imageAlt:
        article.imageAlt ||
        `Jewelry editorial illustrating ${article.title.toLowerCase()}`,
      wordCount,
      readingMinutes,
      read: `${readingMinutes} MIN READ`,
    }
  })
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))

export const featuredArticle =
  articles.find((article) => article.featured) || articles[0]
export const homepageJournalArticles = [
  'building-a-capsule-jewelry-wardrobe',
  'a-travel-ritual-for-treasured-pieces',
  'a-softer-way-to-style-pearls',
]
  .map((slug) => articles.find((article) => article.slug === slug))
  .filter(Boolean)
