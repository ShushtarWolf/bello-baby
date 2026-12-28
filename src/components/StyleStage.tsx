import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { BABY_FIT, HANGABLE, productById } from '../data/catalog'
import { prefersReducedMotion } from '../lib/format'
import type { Product } from '../types'

type Props = {
  product: Product
  shoes: boolean
  backpack: boolean
  match: boolean
  onPrev: () => void
  onNext: () => void
}

export function StyleStage({ product, shoes, backpack, match, onPrev, onNext }: Props) {
  const [incoming, setIncoming] = useState<Product | null>(null)
  const reduced = prefersReducedMotion()
  const hangIndex = HANGABLE.findIndex((item) => item.id === product.id)
  const prev = hangIndex > 0 ? HANGABLE[hangIndex - 1] : null
  const next = hangIndex >= 0 && hangIndex < HANGABLE.length - 1 ? HANGABLE[hangIndex + 1] : null
  const fit = BABY_FIT[product.id] ?? { width: 56, top: 32, left: 50 }
  const overalls = productById('bello-08')
  const sneaker = productById('bello-09')
  const bag = productById('bello-10')
  const showMatch = match && (product.category === 'top' || product.category === 'outerwear')

  useEffect(() => {
    setIncoming(product)
    const timer = window.setTimeout(() => setIncoming(null), reduced ? 0 : 520)
    return () => window.clearTimeout(timer)
  }, [product, reduced])

  return (
    <div className="style-stage">
      {prev ? <img className="ghost prev" src={prev.image} alt="" /> : null}
      {next ? <img className="ghost next" src={next.image} alt="" /> : null}

      <div className="style-nav">
        <button type="button" aria-label="مدل بعدی" onClick={onNext}>‹</button>
        <button type="button" aria-label="مدل قبلی" onClick={onPrev}>›</button>
      </div>

      <div className="baby-wrap">
        <img className="baby" src={`${import.meta.env.BASE_URL}baby-model.webp`} alt="مدل کودک بلو بیبی" />
        <img className="baby baby-fore" src={`${import.meta.env.BASE_URL}baby-model.webp`} alt="" aria-hidden="true" />

        {showMatch ? (
          <img
            className="worn"
            src={overalls.image}
            alt=""
            style={{ width: `${BABY_FIT['bello-08'].width}%`, top: `${BABY_FIT['bello-08'].top}%`, left: '50%', zIndex: 2 }}
          />
        ) : null}

        <AnimatePresence mode="wait">
          <motion.div
            key={product.id}
            className="worn-layer"
            initial={reduced ? false : { opacity: 0, y: -18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: 10 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          >
            <img
              className="worn"
              src={product.image}
              alt={product.title}
              style={{
              width: `${showMatch ? fit.width * 0.92 : fit.width}%`,
              top: `${showMatch ? fit.top - 0.4 : fit.top}%`,
              left: `${fit.left}%`,
            }}
            />
          </motion.div>
        </AnimatePresence>

        {shoes ? (
          <>
            <img
              className="worn accessory"
              src={sneaker.image}
              alt=""
              style={{ width: '34%', top: '86.8%', left: '33%' }}
            />
            <img
              className="worn accessory"
              src={sneaker.image}
              alt=""
              style={{ width: '34%', top: '86.8%', left: '67%', transform: 'translateX(-50%) scaleX(-1)' }}
            />
          </>
        ) : null}

        {backpack ? (
          <img
            className="worn accessory"
            src={bag.image}
            alt=""
            style={{ width: '30%', top: '54%', left: '84%' }}
          />
        ) : null}
      </div>

      <AnimatePresence>
        {incoming && !reduced ? (
          <motion.img
            key={`float-${incoming.id}`}
            className="float-in"
            src={incoming.image}
            alt=""
            initial={{ opacity: 0.95, x: 40, rotate: -7, scale: 1 }}
            animate={{ opacity: 0, x: 0, rotate: -7, scale: 0.72 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        ) : null}
      </AnimatePresence>
    </div>
  )
}
