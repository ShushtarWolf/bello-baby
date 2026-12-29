// Phone-tilt motion for the rack and try-on.
// Sensor values live outside React; the animation loop writes transforms directly to DOM nodes.

export type TiltStatus = 'off' | 'on' | 'denied' | 'unavailable'

type Listener = () => void

const listeners = new Set<Listener>()
let status: TiltStatus = 'off'
let listening = false
let needsCalibration = true
let raw = 0 // screen-relative left/right tilt, degrees
let neutral = 0
let smooth = 0
let lastSample = 0
let hasSample = false

function emit() {
  for (const l of listeners) l()
}

export function getTiltStatus() {
  return status
}

export function subscribeTilt(l: Listener) {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

function setStatus(next: TiltStatus) {
  if (status === next) return
  status = next
  emit()
}

export function tiltSupported() {
  return typeof window !== 'undefined' && 'DeviceOrientationEvent' in window
}

/** Touch phone/tablet: coarse pointer and not a wide desktop layout. */
export function isTouchDevice() {
  if (typeof window === 'undefined') return false
  const coarse = window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0
  const desktop = window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches
  return coarse && !desktop
}

function screenAngle() {
  const so = window.screen && window.screen.orientation
  // WebKit has reported angle 90 for portrait-primary, so trust the orientation type first.
  const type = so && typeof so.type === 'string' ? so.type : ''
  if (type === 'portrait-primary') return 0
  if (type === 'portrait-secondary') return 180
  if (type === 'landscape-primary') return 90
  if (type === 'landscape-secondary') return 270
  const legacy = (window as unknown as { orientation?: number }).orientation
  if (typeof legacy === 'number') return ((legacy % 360) + 360) % 360
  if (so && typeof so.angle === 'number') return so.angle
  return window.innerWidth > window.innerHeight ? 90 : 0
}

// Map device beta/gamma to the left/right tilt of the screen as currently rotated.
function screenRelativeTilt(beta: number, gamma: number) {
  const b = (beta * Math.PI) / 180
  const g = (gamma * Math.PI) / 180
  const a = (screenAngle() * Math.PI) / 180
  // Gravity component along the screen's horizontal axis.
  const gx = Math.sin(g) * Math.cos(b) * Math.cos(a) + Math.sin(b) * Math.sin(a)
  return (Math.asin(Math.max(-1, Math.min(1, gx))) * 180) / Math.PI
}

function onOrientation(e: DeviceOrientationEvent) {
  if (e.beta === null || e.gamma === null || e.beta === undefined || e.gamma === undefined) return
  raw = screenRelativeTilt(e.beta, e.gamma)
  lastSample = performance.now()
  if (!hasSample) {
    hasSample = true
    needsCalibration = true
  }
}

function startListening() {
  if (listening) return
  listening = true
  hasSample = false
  needsCalibration = true
  window.addEventListener('deviceorientation', onOrientation)
  window.addEventListener('orientationchange', recalibrate)
  window.screen?.orientation?.addEventListener?.('change', recalibrate)
}

function stopListening() {
  if (!listening) return
  listening = false
  window.removeEventListener('deviceorientation', onOrientation)
  window.removeEventListener('orientationchange', recalibrate)
  window.screen?.orientation?.removeEventListener?.('change', recalibrate)
}

export function recalibrate() {
  needsCalibration = true
}

type PermissionCtor = { requestPermission?: () => Promise<'granted' | 'denied' | string> }

/**
 * Must be called synchronously from a tap handler so iOS Safari accepts the permission request.
 */
export function toggleTilt() {
  if (status === 'on') {
    stopListening()
    smooth = 0
    setStatus('off')
    return
  }
  if (!tiltSupported()) {
    setStatus('unavailable')
    return
  }
  const ctor = window.DeviceOrientationEvent as unknown as PermissionCtor
  if (typeof ctor.requestPermission === 'function') {
    let p: Promise<string>
    try {
      p = ctor.requestPermission()
    } catch {
      setStatus('denied')
      return
    }
    p.then(
      (res) => {
        if (res === 'granted') {
          startListening()
          setStatus('on')
        } else {
          setStatus('denied')
        }
      },
      () => setStatus('denied'),
    )
    return
  }
  startListening()
  setStatus('on')
}

/**
 * Advance the filtered tilt signal. Returns a value in [-1, 1].
 * Calibrates to the angle the phone is held at, then slowly re-centres.
 */
export function stepTilt(dt: number, now: number) {
  if (status !== 'on' || !hasSample) return 0
  if (needsCalibration) {
    neutral = raw
    smooth = 0
    needsCalibration = false
    return 0
  }
  let rel = raw - neutral
  // Wrap-around safety
  if (rel > 180) rel -= 360
  if (rel < -180) rel += 360

  // Slowly follow the held angle so a new resting posture becomes neutral again.
  // Follow faster when the phone is far from neutral for a long time, but always slow.
  const recenter = 1 - Math.exp(-dt / 6)
  // Only drift the neutral point while the phone is being held fairly still.
  neutral += rel * recenter * 0.9

  const clamped = Math.max(-22, Math.min(22, rel))
  const target = Math.abs(clamped) < 0.6 ? 0 : clamped / 22 // dead zone for hand jitter
  const k = 1 - Math.exp(-dt / 0.09)
  smooth += (target - smooth) * k

  // If the sensor stops delivering, ease back to rest.
  if (now - lastSample > 1500) smooth += (0 - smooth) * (1 - Math.exp(-dt / 0.4))
  return smooth
}

export function tiltIsOn() {
  return status === 'on'
}
