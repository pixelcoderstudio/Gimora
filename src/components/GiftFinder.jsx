import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, RotateCcw, X } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { giftQuestions, recommendGifts } from '../data/gifting'
import { products } from '../data/products'
import { money } from '../utils/commerce'
import Dialog from './Dialog'

function GiftJourney({ close }) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState({
    occasion: '',
    style: '',
    budget: '',
  })
  const title = useRef(null)
  const { openQuickView } = useStore()
  useEffect(() => {
    if (step > 0) title.current?.focus({ preventScroll: true })
  }, [step])
  const question = giftQuestions[step]
  const results = recommendGifts(products, answers)
  const noExactStyle =
    results.length && !results.some((result) => result.styleMatch)
  return (
    <div className="gift-finder-layout">
      <div className="gift-finder-photo">
        <img
          src="/images/pearls.jpg"
          alt="Pearl jewelry resting on pale stone"
        />
        <span>THE GEMORA GIFT EDIT</span>
      </div>
      <div className="gift-finder-body">
        <div className="finder-top">
          <p className="eyebrow">YOUR PERSONAL GIFT EDIT</p>
          <button
            className="icon-button"
            aria-label="Close gift finder"
            onClick={close}
          >
            <X size={21} />
          </button>
        </div>
        <div
          className="finder-progress"
          role="img"
          aria-label={
            step < 3 ? `Step ${step + 1} of 3` : 'Your recommendations'
          }
        >
          {giftQuestions.map((item, index) => (
            <span key={item.key} className={index <= step ? 'complete' : ''} />
          ))}
        </div>
        <h2 tabIndex={-1} ref={title}>
          {question?.title || 'A little something, just for them.'}
        </h2>
        <p className="finder-description">
          {question?.description ||
            (noExactStyle
              ? 'A few alternatives within your budget, with a little GEMORA spirit.'
              : `Thoughtfully selected for ${answers.occasion.toLowerCase()}. All within your budget.`)}
        </p>
        {question ? (
          <>
            <div
              className="finder-choices"
              role="group"
              aria-label={question.title}
            >
              {question.options.map((option) => (
                <button
                  key={option.value}
                  className={
                    answers[question.key] === option.value ? 'selected' : ''
                  }
                  aria-pressed={answers[question.key] === option.value}
                  onClick={() =>
                    setAnswers({ ...answers, [question.key]: option.value })
                  }
                >
                  <strong>{option.title}</strong>
                  <span>{option.detail}</span>
                  {answers[question.key] === option.value && (
                    <Check size={16} />
                  )}
                </button>
              ))}
            </div>
            <div className="finder-navigation">
              <button
                type="button"
                className="text-link"
                disabled={step === 0}
                onClick={() => setStep(step - 1)}
              >
                <ArrowLeft size={15} /> Back
              </button>
              <button
                type="button"
                className="button button-dark"
                disabled={!answers[question.key]}
                onClick={() => setStep(step + 1)}
              >
                {step === 2 ? 'Reveal my edit' : 'Continue'}
                <ArrowRight size={15} />
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="finder-results">
              {results.map(({ product, styleMatch }) => (
                <article key={product.id}>
                  <Link to={`/product/${product.id}`} onClick={close}>
                    <img src={product.image} alt={product.name} />
                  </Link>
                  <div>
                    <span>
                      {styleMatch
                        ? 'A match for their style'
                        : 'A thoughtful alternative'}
                    </span>
                    <h3>
                      <Link to={`/product/${product.id}`} onClick={close}>
                        {product.name}
                      </Link>
                    </h3>
                    <p>{money(product.price)}</p>
                    <button
                      className="text-link"
                      onClick={() => openQuickView(product)}
                    >
                      Discover piece <ArrowRight size={13} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
            <div className="finder-navigation">
              <button
                className="text-link"
                onClick={() => {
                  setStep(0)
                  setAnswers({ occasion: '', style: '', budget: '' })
                }}
              >
                <RotateCcw size={14} /> Start again
              </button>
              <Link
                to={`/shop${answers.budget !== 'all' ? `?max=${answers.budget}` : ''}`}
                className="text-link"
                onClick={close}
              >
                Explore more <ArrowRight size={14} />
              </Link>
            </div>
          </>
        )}
        <p className="small-note finder-demo-note">
          Recommendations use the local sample catalog. No data leaves your
          browser.
        </p>
      </div>
    </div>
  )
}

export default function GiftFinder() {
  const { giftFinderOpen, setGiftFinderOpen } = useStore()
  return (
    <Dialog
      open={giftFinderOpen}
      onClose={() => setGiftFinderOpen(false)}
      label="Gift finder"
      className="gift-finder-dialog"
    >
      <GiftJourney close={() => setGiftFinderOpen(false)} />
    </Dialog>
  )
}
