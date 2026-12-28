import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../lib/format'

export function useCountUp(value: number, duration = 520): number {
  const [shown, setShown] = useState(value)
  const shownRef = useRef(value)

  useEffect(() => {
    if (prefersReducedMotion()) {
      shownRef.current = value
      setShown(value)
      return
    }

    const from = shownRef.current
    const start = performance.now()
    let frame = 0

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      const eased = 1 - (1 - progress) ** 3
      const next = Math.round(from + (value - from) * eased)
      shownRef.current = next
      setShown(next)
      if (progress < 1) frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [duration, value])

  return shown
}
