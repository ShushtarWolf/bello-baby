import { useCallback, useEffect, useRef, useState } from 'react'
import { formatCounter, formatToman, toFaDigits } from '../lib/format'
import type { Product } from '../types'

type Props = {
  items: Product[]
  onSelectProduct: (product: Product) => void
}

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v))
}

export function TryOnSection({ items, onSelectProduct }: Props) {
  const sectionRef = useRef<HTMLElement>(null)
  const [activeIdx, setActiveIdx] = useState(0)
  const [prevSrc, setPrevSrc] = useState<string>(items[0].wearImage ?? items[0].image)
  const [useMatch, setUseMatch] = useState(false)
  const lastSrcRef = useRef<string>(items[0].wearImage ?? items[0].image)

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const sec = sectionRef.current
      if (!sec) return
      const rect = sec.getBoundingClientRect()
      const scrollable = Math.max(1, sec.offsetHeight - window.innerHeight)
      const scrolled = clamp(-rect.top, 0, scrollable)
      const nextIdx = clamp(Math.round((scrolled / scrollable) * (items.length - 1)), 0, items.length - 1)
      setActiveIdx((cur) => (cur === nextIdx ? cur : nextIdx))
    }
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) window.cancelAnimationFrame(raf)
    }
  }, [items.length])

  const active = items[activeIdx]
  const currentSrc =
    useMatch && active.wearMatchImage ? active.wearMatchImage : (active.wearImage ?? active.image)

  useEffect(() => {
    if (currentSrc !== lastSrcRef.current) {
      setPrevSrc(lastSrcRef.current)
      lastSrcRef.current = currentSrc
    }
  }, [currentSrc])

  // Reset match toggle when switching to an item without a match variant
  useEffect(() => {
    if (!active.wearMatchImage && useMatch) setUseMatch(false)
  }, [active.wearMatchImage, useMatch])

  const scrollToIndex = useCallback(
    (idx: number) => {
      const clamped = clamp(idx, 0, items.length - 1)
      const sec = sectionRef.current
      if (!sec) return
      const secTop = sec.getBoundingClientRect().top + window.scrollY
      const scrollable = Math.max(1, sec.offsetHeight - window.innerHeight)
      const targetY = secTop + (clamped / (items.length - 1)) * scrollable
      window.scrollTo({ top: targetY, behavior: 'smooth' })
    },
    [items.length],
  )

  const prevProduct = activeIdx > 0 ? items[activeIdx - 1] : null
  const nextProduct = activeIdx < items.length - 1 ? items[activeIdx + 1] : null

  return (
    <section id="tryon" ref={sectionRef} className="tryon-section" aria-label="پرو زنده روی مدل کودک">
      <div className="tryon-sticky">
        <div className="tryon-header">
          <div className="tryon-eyebrow">پرو زنده</div>
          <h2 className="tryon-headline">
            یک مدل کودک، <span>هشت لباس.</span>
          </h2>
          <p className="tryon-sub">
            با اسکرول یا انتخاب هر ردیف، لباس بعدی از رگال روی مانکن کودک پرو می‌شود تا تن‌خور واقعی را ببینید.
          </p>
        </div>

        <div className="tryon-stage">
          {prevProduct && (
            <img
              className="tryon-ghost tryon-ghost-prev"
              src={prevProduct.image}
              alt=""
              aria-hidden="true"
              loading="eager"
              decoding="async"
            />
          )}

          <div className="mannequin-box">
            <div className="mannequin-shadow" aria-hidden="true" />
            <img
              className="mannequin-img"
              src={prevSrc}
              alt=""
              aria-hidden="true"
              width={720}
              height={960}
              loading="eager"
              decoding="sync"
            />
            <img
              key={currentSrc}
              className="mannequin-img mannequin-img-wipe"
              src={currentSrc}
              alt={`پرو ${active.title} روی مانکن کودک`}
              width={720}
              height={960}
              loading="eager"
              decoding="sync"
            />
          </div>

          {nextProduct && (
            <img
              className="tryon-ghost tryon-ghost-next"
              src={nextProduct.image}
              alt=""
              aria-hidden="true"
              loading="eager"
              decoding="async"
            />
          )}

          {active.wearMatchImage && (
            <button
              type="button"
              className={`tryon-match-toggle ${useMatch ? 'is-active' : ''}`}
              onClick={() => setUseMatch((v) => !v)}
              aria-pressed={useMatch}
            >
              <span>{useMatch ? '✓ ست با بیلرسوت جین' : '+ پرو ست با بیلرسوت جین'}</span>
            </button>
          )}
        </div>

        {/* Desktop clickable 01..08 list (Hale-style) */}
        <div className="tryon-index-list" aria-label="انتخاب لباس برای پرو">
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className={`tryon-index-btn ${i === activeIdx ? 'is-active' : ''}`}
              onClick={() => scrollToIndex(i)}
            >
              <span className="eyebrow-index" dir="ltr">
                {toFaDigits(String(i + 1).padStart(2, '0'))}
              </span>
              <span>{item.shortTitle}</span>
            </button>
          ))}
        </div>

        <div className="tryon-bottom">
          <div className="tryon-meta">
            <div className="eyebrow-index" dir="ltr">
              {formatCounter(activeIdx + 1, items.length)}
            </div>
            <h3 className="tryon-title">{active.title}</h3>
            <div className="tryon-submeta">
              <span>{active.colorLabel}</span>
              <span>·</span>
              <bdi dir="ltr">{active.brand}</bdi>
            </div>
          </div>

          <div className="tryon-actions">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="rail-price">{formatToman(active.price)}</span>
              <span className="sample-tag">قیمت نمونه</span>
            </div>
            <button type="button" className="pill-btn" onClick={() => onSelectProduct(active)}>
              مشاهده و سفارش
            </button>
          </div>
        </div>

        <div className="tryon-mobile-nav">
          <button
            type="button"
            className="circle-arrow"
            aria-label="پرو لباس قبلی"
            disabled={activeIdx === 0}
            onClick={() => scrollToIndex(activeIdx - 1)}
          >
            →
          </button>
          <span className="eyebrow-index" dir="ltr">
            {formatCounter(activeIdx + 1, items.length)}
          </span>
          <button
            type="button"
            className="circle-arrow"
            aria-label="پرو لباس بعدی"
            disabled={activeIdx === items.length - 1}
            onClick={() => scrollToIndex(activeIdx + 1)}
          >
            ←
          </button>
        </div>
      </div>
    </section>
  )
}
