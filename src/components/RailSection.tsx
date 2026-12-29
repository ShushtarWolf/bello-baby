import { useCallback, useEffect, useRef, useState, type TouchEvent } from 'react'
import { formatCounter, formatToman } from '../lib/format'
import type { Product } from '../types'
import { TiltToggle } from './TiltToggle'
import { registerTiltStage, wakeTiltLoop } from '../lib/tiltMotion'
import { subscribeTilt } from '../lib/tilt'

type Props = {
  items: Product[]
  onSelectProduct: (product: Product) => void
}

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v))
}

export function RailSection({ items, onSelectProduct }: Props) {
  const sectionRef = useRef<HTMLElement>(null)
  const [progress, setProgress] = useState(0)
  const [sway, setSway] = useState(0)
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : false,
  )
  const lastProgressRef = useRef(0)
  const touchStartX = useRef<number | null>(null)
  const touchStartY = useRef<number | null>(null)
  const touchHandled = useRef(false)

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const sync = () => setIsDesktop(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  // Scroll-driven progress across the sticky section (0 .. items.length - 1)
  useEffect(() => {
    let raf = 0
    let swayTimeout = 0

    const update = () => {
      raf = 0
      const sec = sectionRef.current
      if (!sec) return
      const rect = sec.getBoundingClientRect()
      const scrollable = Math.max(1, sec.offsetHeight - window.innerHeight)
      const scrolled = clamp(-rect.top, 0, scrollable)
      const next = (scrolled / scrollable) * (items.length - 1)
      const vel = next - lastProgressRef.current
      lastProgressRef.current = next
      setProgress(next)
      if (Math.abs(vel) > 0.002) {
        setSway(clamp(vel * 32, -5.5, 5.5))
        window.clearTimeout(swayTimeout)
        swayTimeout = window.setTimeout(() => setSway(0), 180)
      }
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
      window.clearTimeout(swayTimeout)
    }
  }, [items.length])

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

  // Phone-tilt pendulums: each garment swings around its hook with its own stiffness and lag.
  const stageRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const pieces = Array.from(stage.querySelectorAll<HTMLElement>('.rail-piece'))
    const tilts = pieces.map((el) => el.querySelector<HTMLElement>('.rail-piece-tilt'))
    const n = pieces.length
    const angle = new Array<number>(n).fill(0)
    const vel = new Array<number>(n).fill(0)
    const lag = new Array<number>(n).fill(0)
    const slope = Math.tan((8.2 * Math.PI) / 180)
    const lastWritten = new Array<string>(n).fill('')
    const unsub = subscribeTilt(() => wakeTiltLoop())
    const unregister = registerTiltStage(stage, (tilt, dt, active) => {
      let moving = false
      const drive = active ? tilt : 0
      for (let i = 0; i < n; i++) {
        const piece = pieces[i]
        const inner = tilts[i]
        if (!inner) continue
        // Slightly different response per garment so they don't move as one block.
        const stiffness = 26 + ((i * 7) % 5) * 5.5
        const damping = 4.2 + ((i * 3) % 4) * 0.7
        const tau = 0.05 + ((i * 5) % 6) * 0.035
        lag[i] += (drive - lag[i]) * (1 - Math.exp(-dt / tau))
        // Depth: the front garment (largest on screen) swings a touch more than those behind.
        const w = piece.offsetWidth || 1
        const depth = Math.min(1.15, Math.max(0.55, piece.getBoundingClientRect().width / w))
        const target = -lag[i] * 7.5 * depth
        const steps = 2
        const h = dt / steps
        for (let k = 0; k < steps; k++) {
          const acc = stiffness * (target - angle[i]) - damping * vel[i]
          vel[i] += acc * h
          angle[i] += vel[i] * h
        }
        angle[i] = Math.max(-8, Math.min(8, angle[i]))
        if (Math.abs(angle[i]) > 0.01 || Math.abs(vel[i]) > 0.02 || Math.abs(lag[i]) > 0.002) moving = true
        // Depth parallax slides along the rail, so every hook stays on the rail line.
        const front = piece.classList.contains('is-front')
        const shift = active ? drive * (front ? 5 : -3.5) * (isDesktop ? 1.3 : 1) : 0
        const settled = !active && Math.abs(angle[i]) < 0.01 && Math.abs(vel[i]) < 0.02
        const key = settled && Math.abs(shift) < 0.05 ? '' : angle[i].toFixed(2) + '|' + shift.toFixed(2)
        if (key !== lastWritten[i]) {
          lastWritten[i] = key
          if (key === '') {
            inner.style.transform = ''
            piece.style.removeProperty('--tilt-x')
            piece.style.removeProperty('--tilt-y')
          } else {
            inner.style.transform = 'rotate(' + angle[i].toFixed(2) + 'deg)'
            piece.style.setProperty('--tilt-x', shift.toFixed(2) + 'px')
            piece.style.setProperty('--tilt-y', (shift * slope).toFixed(2) + 'px')
          }
        }
      }
      return moving
    })
    return () => {
      unsub()
      unregister()
    }
  }, [items.length, isDesktop])

  const activeIdx = clamp(Math.round(progress), 0, items.length - 1)
  const active = items[activeIdx]

  // Horizontal touch swipe on mobile stage
  const onTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return
    touchStartX.current = e.touches[0].clientX
    touchStartY.current = e.touches[0].clientY
    touchHandled.current = false
  }

  const onTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null || touchStartY.current === null || touchHandled.current) return
    const dx = e.touches[0].clientX - touchStartX.current
    const dy = e.touches[0].clientY - touchStartY.current
    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      touchHandled.current = true
      // Swiping left advances to next garment along the rail; swiping right goes back
      scrollToIndex(dx < 0 ? activeIdx + 1 : activeIdx - 1)
    }
  }

  const onTouchEnd = () => {
    touchStartX.current = null
    touchStartY.current = null
  }

  // Exact rail slope geometry: tan(8.2deg) ≈ 0.1441
  const slope = Math.tan((8.2 * Math.PI) / 180)
  const stepX = isDesktop ? 54 : 34

  return (
    <section id="rail" ref={sectionRef} className="rail-section" aria-label="رگال لباس‌ها">
      <div className="rail-sticky">
        <div className="rail-grid">
          {/* Angled rail + hanging garments (Safari-safe 2D composited transforms, zero drop-shadow filter, zero lazy load) */}
          <div
            className="rail-stage"
            ref={stageRef}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
          >
            <div className="rail-bar" aria-hidden="true" />
            {items.map((product, i) => {
              const delta = i - progress
              let x = 0
              let y = 0
              let scaleX = 1
              let scaleY = 1
              let skewY = 0
              let opacity = 1

              if (delta >= 0) {
                // First garment sits full-width; queued items step tightly along the angled rail
                // with foreshortened scaleX so they look turned ~62deg like Hale, without 3D WebKit bugs.
                const firstGap = Math.min(delta, 1) * (isDesktop ? 132 : 84)
                const restGap = Math.max(0, delta - 1) * stepX
                x = firstGap + restGap
                y = x * slope
                const depthScale = 1 - Math.min(delta, 7) * 0.032
                scaleY = depthScale
                scaleX = depthScale * (1 - Math.min(delta, 1) * 0.54)
                skewY = Math.min(delta, 1) * 2.5
                opacity = delta > 6.5 ? 0 : 1
              } else {
                // Passed garment glides gently off the front-left
                x = delta * (isDesktop ? 260 : 190)
                y = x * slope - Math.abs(delta) * 14
                scaleX = 1 + delta * 0.06
                scaleY = 1 + delta * 0.06
                opacity = clamp(1 + delta * 1.35, 0, 1)
              }

              const isFront = Math.abs(delta) < 0.45
              const zIndex = Math.round(50 - Math.abs(delta) * 5)
              const localSway = isFront ? sway : sway * 0.35

              return (
                <div
                  key={product.id}
                  className={`rail-piece ${isFront ? 'is-front' : ''}`}
                  style={{
                    transform: `translate3d(var(--tilt-x, 0px), var(--tilt-y, 0px), 0) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)}) skewY(${skewY.toFixed(2)}deg)`,
                    opacity: Number(opacity.toFixed(3)),
                    zIndex,
                  }}
                  onClick={() => isFront && onSelectProduct(product)}
                  role={isFront ? 'button' : undefined}
                  tabIndex={isFront ? 0 : -1}
                  aria-label={isFront ? `مشاهده جزئیات ${product.title}` : undefined}
                  onKeyDown={(e) => {
                    if (isFront && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault()
                      onSelectProduct(product)
                    }
                  }}
                >
                  <div className="rail-piece-tilt">
                  <div
                    className="rail-piece-sway"
                    style={{ transform: `rotate(${localSway.toFixed(2)}deg)` }}
                  >
                    <img
                      className="rail-piece-img"
                      src={product.rackImage ?? product.image}
                      alt={product.title}
                      width={900}
                      height={1120}
                      loading="eager"
                      decoding="sync"
                      draggable={false}
                    />
                  </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Editorial Product Info directly on warm stone canvas */}
          <div className="rail-info">
            <div className="eyebrow-index" dir="ltr">
              {formatCounter(activeIdx + 1, items.length)}
            </div>
            <h1 className="rail-title">
              {active.title}
              <span className="rail-color">{active.colorLabel}</span>
            </h1>

            <p className="rail-desc-desktop">{active.subtitle}</p>
            <dl className="rail-specs-desktop">
              <dt>برند</dt>
              <dd>
                <bdi dir="ltr" className="ltr-nowrap">{active.brand}</bdi>
              </dd>
              <dt>جنس</dt>
              <dd>{active.material}</dd>
              <dt>تن‌خور</dt>
              <dd>{active.fit}</dd>
              <dt>سایز</dt>
              <dd>{active.sizes.slice(0, 5).join(' / ')}</dd>
            </dl>

            <div className="rail-meta-row">
              <span className="rail-price">{formatToman(active.price)}</span>
              <span className="sample-tag">قیمت نمونه</span>
              <span className="brand-chip">
                <bdi dir="ltr" className="ltr-nowrap">{active.brand}</bdi>
              </span>
              <button
                type="button"
                className="rail-details-link"
                onClick={() => onSelectProduct(active)}
              >
                <span>مشاهده جزئیات</span>
                <span aria-hidden="true">↖</span>
              </button>
            </div>
          </div>
        </div>

        <TiltToggle place="rail" />

        {/* Bottom Rail Navigation Bar (Hale-style) */}
        <div className="rail-controls">
          <div className="rail-footer-caption">
            <span>کالکشن بلو بیبی</span>
            <span>·</span>
            <span>اسکرول · انتخاب · پرو زنده</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 18, width: isDesktop ? 'auto' : '100%' }}>
            <button
              type="button"
              className="circle-arrow"
              aria-label="لباس قبلی"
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
              aria-label="لباس بعدی"
              disabled={activeIdx === items.length - 1}
              onClick={() => scrollToIndex(activeIdx + 1)}
            >
              ←
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
