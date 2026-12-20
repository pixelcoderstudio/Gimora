export const giftQuestions = [
  {
    key: 'occasion',
    title: 'What are we celebrating?',
    description: 'A milestone, a moment, or simply someone wonderful.',
    options: [
      {
        value: 'Birthday',
        title: 'A birthday',
        detail: 'Another chapter, beautifully marked.',
      },
      {
        value: 'Anniversary',
        title: 'An anniversary',
        detail: 'For everything you have shared.',
      },
      {
        value: 'Wedding',
        title: 'A wedding',
        detail: 'Something for their forever.',
      },
      {
        value: 'Just because',
        title: 'Just because',
        detail: 'No occasion needed.',
      },
    ],
  },
  {
    key: 'style',
    title: 'What feels most like them?',
    description: 'Follow their style. We will find a few pieces to match.',
    options: [
      {
        value: 'Minimal',
        title: 'Quiet & minimal',
        detail: 'Simple lines, everyday ease.',
      },
      {
        value: 'Sparkling',
        title: 'A little sparkle',
        detail: 'Light-catching, quietly memorable.',
      },
      {
        value: 'Pearl',
        title: 'Soft & timeless',
        detail: 'Pearls and familiar favorites.',
      },
      {
        value: 'Statement',
        title: 'Bold & expressive',
        detail: 'A piece with a little presence.',
      },
    ],
  },
  {
    key: 'budget',
    title: 'Choose your budget.',
    description: 'A thoughtful gift, at a price that feels right.',
    options: [
      {
        value: '100',
        title: 'Up to $100',
        detail: 'Little things, lovely meanings.',
      },
      {
        value: '250',
        title: 'Up to $250',
        detail: 'A considered everyday luxury.',
      },
      {
        value: '750',
        title: 'Up to $750',
        detail: 'For a moment worth remembering.',
      },
      {
        value: 'all',
        title: 'No set budget',
        detail: 'Let the piece do the talking.',
      },
    ],
  },
]

export function recommendGifts(products, answers) {
  const budget = answers.budget === 'all' ? Infinity : Number(answers.budget)
  const eligible = products.filter(
    (product) => product.available && product.price <= budget
  )
  return eligible
    .map((product) => {
      const styleMatch =
        answers.style === 'Minimal'
          ? product.stone === 'None'
          : answers.style === 'Sparkling'
            ? product.stone === 'Diamond'
            : answers.style === 'Pearl'
              ? product.stone === 'Pearl'
              : product.collections.includes('statement-pieces')
      let score = styleMatch ? 5 : 0
      if (
        answers.occasion === 'Wedding' &&
        product.collections.includes('wedding-collection')
      )
        score += 2
      if (
        answers.occasion === 'Anniversary' &&
        ['Bracelets', 'Necklaces'].includes(product.group)
      )
        score += 2
      if (answers.occasion === 'Birthday' && product.category === 'Gift Sets')
        score += 2
      if (
        answers.occasion === 'Just because' &&
        product.collections.includes('everyday-essentials')
      )
        score += 2
      return { product, score, styleMatch }
    })
    .sort(
      (a, b) => b.score - a.score || b.product.popularity - a.product.popularity
    )
    .slice(0, 3)
}
