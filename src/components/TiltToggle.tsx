import { useEffect, useState } from 'react'
import { getTiltStatus, isTouchDevice, subscribeTilt, tiltSupported, toggleTilt } from '../lib/tilt'

export function TiltToggle({ place }: { place: 'rail' | 'tryon' }) {
  const [status, setStatus] = useState(getTiltStatus)
  const [show, setShow] = useState(false)

  useEffect(() => subscribeTilt(() => setStatus(getTiltStatus())), [])

  useEffect(() => {
    const sync = () => setShow(isTouchDevice() && tiltSupported())
    sync()
    window.addEventListener('resize', sync)
    return () => window.removeEventListener('resize', sync)
  }, [])

  if (!show) return null

  const on = status === 'on'
  const label =
    status === 'denied' ? 'دسترسی حرکت رد شد' : status === 'unavailable' ? 'حرکت در دسترس نیست' : 'حرکت با گوشی'

  return (
    <button
      type="button"
      className={`tilt-toggle tilt-toggle-${place}${on ? ' is-on' : ''}`}
      aria-pressed={on}
      aria-label={on ? 'خاموش کردن حرکت با گوشی' : 'روشن کردن حرکت با گوشی'}
      disabled={status === 'unavailable'}
      onClick={() => toggleTilt()}
    >
      <span className="tilt-toggle-dot" aria-hidden="true" />
      <span>{label}</span>
    </button>
  )
}
