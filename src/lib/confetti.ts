import confetti from 'canvas-confetti'

const COLORS = ['#8b5cf6', '#22d3ee', '#34d399', '#a78bfa', '#67e8f9']

export interface Origin {
  x: number
  y: number
}

export function originFromElement(el: HTMLElement | null): Origin {
  if (!el || typeof window === 'undefined') return { x: 0.5, y: 0.45 }
  const r = el.getBoundingClientRect()
  return {
    x: (r.left + r.width / 2) / window.innerWidth,
    y: (r.top + r.height / 2) / window.innerHeight,
  }
}

/** A restrained, premium sparkle burst — used when a branch (pair) completes. */
export function fireCelebration(origin: Origin = { x: 0.5, y: 0.45 }) {
  confetti({
    particleCount: 48,
    spread: 78,
    startVelocity: 34,
    origin,
    colors: COLORS,
    scalar: 0.85,
    ticks: 180,
    gravity: 0.9,
    decay: 0.92,
    disableForReducedMotion: true,
  })
  window.setTimeout(
    () =>
      confetti({
        particleCount: 26,
        spread: 110,
        startVelocity: 22,
        origin,
        colors: COLORS,
        scalar: 0.7,
        ticks: 160,
        disableForReducedMotion: true,
      }),
    110,
  )
}
