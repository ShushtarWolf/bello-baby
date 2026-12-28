import { useEffect, useRef, type PointerEvent } from 'react'
import { HANGER_DROP } from '../data/catalog'
import { formatCounter, prefersReducedMotion } from '../lib/format'
import type { Product } from '../types'
import { WoodenHanger } from './WoodenHanger'

type Props = {
  items: Product[]
  index: number
  onIndexChange: (index: number) => void
  onOpen: () => void
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

export function HangerRack({ items, index, onIndexChange, onOpen }: Props) {
  const spaceRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<Array<HTMLDivElement | null>>([])
  const swayRefs = useRef<Array<HTMLDivElement | null>>([])
  const progress = useRef(index)
  const target = useRef(index)
  const velocity = useRef(0)
  const sway = useRef(0)
  const swayVel = useRef(0)
  const dragging = useRef(false)
  const lastX = useRef(0)
  const lastT = useRef(0)
  const moved = useRef(false)
  const indexRef = useRef(index)
  const onIndexChangeRef = useRef(onIndexChange)

  indexRef.current = index
  onIndexChangeRef.current = onIndexChange

  useEffect(() => {
    target.current = index
  }, [index])

  useEffect(() => {
    const reduced = prefersReducedMotion()
    let frame = 0

    const paint = () => {
      const p = progress.current
      const zRot = sway.current
      items.forEach((_, i) => {
        const el = itemRefs.current[i]
        const swayEl = swayRefs.current[i]
        if (!el) return
        const delta = i - p
        const abs = Math.abs(delta)
        let x = 0
        let y = 0
        let z = 0
        let rotY = 0
        let scale = 1
        let opacity = 1

        if (delta >= 0) {
          x = delta * 54
          y = -10 + delta * 10
          z = 40 - delta * 92
          rotY = clamp(delta * 64, 0, 66)
          scale = 1 - Math.min(delta, 5) * 0.035
          opacity = delta > 4.4 ? 0 : 1 - Math.max(0, delta - 3.1) * 0.42
        } else {
          x = delta * 150
          y = 2 - delta * 16
          z = 20 + delta * 30
          rotY = delta * 16
          scale = 1 + delta * 0.05
          opacity = clamp(1 + delta / 0.72, 0, 1)
        }

        const front = abs < 0.45
        el.style.opacity = String(opacity)
        el.style.zIndex = String(Math.round(40 - abs * 4))
        el.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateY(${rotY}deg) scale(${scale})`
        el.classList.toggle('is-front', front)
        el.setAttribute('aria-hidden', front ? 'false' : 'true')
        if (swayEl) {
          const local = front ? zRot : zRot * 0.45
          swayEl.style.transform = `rotateZ(${local}deg)`
        }
      })
    }

    const tick = () => {
      if (!dragging.current) {
        const diff = target.current - progress.current
        if (reduced) {
          progress.current = target.current
          velocity.current = 0
        } else {
          velocity.current += diff * 0.16
          velocity.current *= 0.72
          progress.current += velocity.current
          if (Math.abs(diff) < 0.001 && Math.abs(velocity.current) < 0.001) {
            progress.current = target.current
            velocity.current = 0
          }
        }

        const swayTarget = 0
        swayVel.current += (swayTarget - sway.current) * 0.12
        swayVel.current *= 0.78
        sway.current = clamp(sway.current + swayVel.current, -6, 6)
      }

      paint()
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [items])

  const snapTo = (next: number) => {
    const clamped = clamp(Math.round(next), 0, items.length - 1)
    target.current = clamped
    if (clamped !== indexRef.current) onIndexChangeRef.current(clamped)
  }

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    dragging.current = true
    moved.current = false
    lastX.current = event.clientX
    lastT.current = performance.now()
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return
    const now = performance.now()
    const dx = event.clientX - lastX.current
    const dt = Math.max(16, now - lastT.current)
    if (Math.abs(dx) > 2) moved.current = true
    // Dragging left advances the rack.
    progress.current = clamp(progress.current - dx / 140, -0.35, items.length - 0.65)
    target.current = progress.current
    const instant = (-dx / dt) * 18
    swayVel.current = instant
    sway.current = clamp(sway.current + instant * 0.35, -6, 6)
    lastX.current = event.clientX
    lastT.current = now
  }

  const onPointerUp = () => {
    if (!dragging.current) return
    dragging.current = false
    if (!moved.current) {
      onOpen()
      return
    }
    snapTo(progress.current)
  }

  useEffect(() => {
    const node = spaceRef.current
    if (!node) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY
      sway.current = clamp(sway.current + delta * 0.01, -6, 6)
      progress.current = clamp(progress.current + delta / 280, 0, items.length - 1)
      target.current = progress.current
      snapTo(progress.current + Math.sign(delta) * 0.2)
    }
    node.addEventListener('wheel', onWheel, { passive: false })
    return () => node.removeEventListener('wheel', onWheel)
  }, [items.length])

  return (
    <>
      <div
        ref={spaceRef}
        className="rack-space"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div className="rail" />
        <div className="rail-shadow" />
        <div className="floor-shadow" />
        {items.map((product, i) => (
          <div
            key={product.id}
            className="hang-item"
            ref={(node) => {
              itemRefs.current[i] = node
            }}
          >
            <div
              className="sway"
              ref={(node) => {
                swayRefs.current[i] = node
              }}
            >
              <WoodenHanger />
              <img
                className="garment"
                src={product.image}
                alt={product.title}
                draggable={false}
                loading={i < 2 ? 'eager' : 'lazy'}
                decoding="async"
                style={{ top: HANGER_DROP[product.id] ?? 18 }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="rack-nav">
        <button type="button" aria-label="قطعه بعدی" onClick={() => snapTo(index + 1)}>
          ‹
        </button>
        <div className="counter" dir="ltr">{formatCounter(index + 1, items.length)}</div>
        <button type="button" aria-label="قطعه قبلی" onClick={() => snapTo(index - 1)}>
          ›
        </button>
      </div>
    </>
  )
}
