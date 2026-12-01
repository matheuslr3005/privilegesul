'use client'

/**
 * Tiny pink confetti. One full-screen canvas created on first use, removed when the burst ends.
 * Skipped entirely with prefers-reduced-motion.
 */
const COLORS = ['#e5017e', '#ff2fa8', '#ff6b4a', '#ffb547', '#ffffff', '#6c4dff']

export function confetti(x: number, y: number, count = 70, spread = 1) {
  if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const c = document.createElement('canvas')
  c.setAttribute('aria-hidden', 'true')
  Object.assign(c.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: '9990' })
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  c.width = window.innerWidth * dpr
  c.height = window.innerHeight * dpr
  document.body.appendChild(c)
  const g = c.getContext('2d')!
  g.scale(dpr, dpr)
  const ps = Array.from({ length: count }, () => {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.9 * spread
    const v = 5 + Math.random() * 9
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 5 + Math.random() * 6, h: 3 + Math.random() * 4, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, col: COLORS[(Math.random() * COLORS.length) | 0], life: 1 }
  })
  let raf = 0
  const frame = () => {
    g.clearRect(0, 0, c.width, c.height)
    let alive = 0
    for (const p of ps) {
      p.vy += 0.34
      p.vx *= 0.985
      p.x += p.vx
      p.y += p.vy
      p.r += p.vr
      p.life -= 0.011
      if (p.life <= 0 || p.y > window.innerHeight + 20) continue
      alive++
      g.save()
      g.globalAlpha = Math.max(0, Math.min(1, p.life * 1.6))
      g.translate(p.x, p.y)
      g.rotate(p.r)
      g.fillStyle = p.col
      g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
      g.restore()
    }
    if (alive) raf = requestAnimationFrame(frame)
    else c.remove()
  }
  raf = requestAnimationFrame(frame)
  window.setTimeout(() => {
    cancelAnimationFrame(raf)
    c.remove()
  }, 4000)
}
