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
  const [outgoingSrc, setOutgoingSrc] = useState<string | null>(null)
  const lastSrcRef = useRef<string>(items[0].wearImage ?? items[0].image)
  const clearTimerRef = useRef<number>(0)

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
  const currentSrc = active.wearImage ?? active.image

  // Clean wipe: clip outgoing layer away top-to-bottom AND unmount it after 390ms
  // so ONLY ONE image remains at rest (never leaves an old outfit peeking behind!).
  useEffect(() => {
    if (currentSrc !== lastSrcRef.current) {
      setOutgoingSrc(lastSrcRef.current)
      lastSrcRef.current = currentSrc
      window.clearTimeout(clearTimerRef.current)
      clearTimerRef.current = window.setTimeout(() => {
        setOutgoingSrc(null)
      }, 390)
    }
  }, [currentSrc])

  useEffect(() => {
    return () => window.clearTimeout(clearTimerRef.current)
  }, [])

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
            هشت لباس، <span>روی تن کودک.</span>
          </h2>
          <p className="tryon-sub">
            با اسکرول یا انتخاب هر ردیف، لباس بعدی از رگال روی مدل کودک پرو می‌شود تا تن‌خور واقعی را ببینید.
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
            {outgoingSrc && outgoingSrc !== currentSrc && (
              <img
                key={`out-${outgoingSrc}`}
                className="mannequin-img mannequin-img-out"
                src={outgoingSrc}
                alt=""
                aria-hidden="true"
                width={420}
                height={886}
                loading="eager"
                decoding="sync"
              />
            )}
            <img
              key={currentSrc}
              className={`mannequin-img ${outgoingSrc ? 'mannequin-img-in' : ''}`}
              src={currentSrc}
              alt={`پرو ${active.title} روی مدل کودک`}
              width={420}
              height={886}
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
              <bdi dir="ltr" className="ltr-nowrap">{active.brand}</bdi>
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
