import { stepTilt, tiltIsOn } from './tilt'

// One shared rAF loop. Runs only while tilt is on and at least one motion stage is on screen.

type Stage = {
  el: HTMLElement
  visible: boolean
  update: (tilt: number, dt: number, active: boolean) => boolean // returns true while still settling
}

const stages = new Set<Stage>()
let raf = 0
let last = 0
let io: IntersectionObserver | null = null

function anyVisible() {
  for (const s of stages) if (s.visible) return true
  return false
}

function frame(now: number) {
  raf = 0
  const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000 || 0.016))
  last = now
  const on = tiltIsOn()
  const tilt = on ? stepTilt(dt, now) : 0
  let settling = false
  for (const s of stages) {
    const active = on && s.visible && !document.hidden
    if (s.update(tilt, dt, active)) settling = true
  }
  if ((on && anyVisible() && !document.hidden) || settling) {
    raf = window.requestAnimationFrame(frame)
  }
}

export function wakeTiltLoop() {
  if (!raf) {
    last = performance.now()
    raf = window.requestAnimationFrame(frame)
  }
}

export function registerTiltStage(el: HTMLElement, update: Stage['update']) {
  if (!io) {
    io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          for (const s of stages) {
            if (s.el === entry.target) s.visible = entry.isIntersecting
          }
        }
        wakeTiltLoop()
      },
      { threshold: 0.01 },
    )
    document.addEventListener('visibilitychange', wakeTiltLoop)
  }
  const stage: Stage = { el, visible: false, update }
  stages.add(stage)
  io.observe(el)
  return () => {
    io?.unobserve(el)
    stages.delete(stage)
  }
}
