import { useRef } from 'react'
import { Emblem } from './Logo'
import type { EventItem } from '../data/events'

/** Typographic poster card with 3D tilt + glare. Swap `.poster__art` for the official art. */
export function EventCard({ ev, index }: { ev: EventItem; index: number }) {
  const ref = useRef<HTMLAnchorElement>(null)

  const move = (e: React.PointerEvent) => {
    const el = ref.current!
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    el.style.setProperty('--ry', `${(x - 0.5) * 16}deg`)
    el.style.setProperty('--rx', `${(0.5 - y) * 12}deg`)
    el.style.setProperty('--gx', `${x * 100}%`)
    el.style.setProperty('--gy', `${y * 100}%`)
  }
  const leave = () => {
    const el = ref.current!
    el.style.setProperty('--ry', '0deg')
    el.style.setProperty('--rx', '0deg')
  }

  return (
    <a
      ref={ref}
      href={ev.ticketUrl}
      className={`poster poster--${ev.theme}`}
      onPointerMove={move}
      onPointerLeave={leave}
      data-cursor="card"
      data-cursor-label="Ingressos"
    >
      <div className="poster__inner">
        <div className="poster__top">
          <span className="poster__brand">
            <Emblem className="poster__emblem" /> PRIVILÈGE <b>XANGRI-LÁ</b>
          </span>
          <span className="poster__idx">0{index + 1}</span>
        </div>

        <div className="poster__art" aria-hidden>
          <div className="poster__orb" />
          <div className="poster__stack">
            {[1, 0.38, 0.2, 0.09].map((o, i) => (
              <span key={i} style={{ opacity: o }}>
                {ev.title}
              </span>
            ))}
          </div>
        </div>

        <div className="poster__bottom">
          <p className="poster__kicker">{ev.kicker}</p>
          <div className="poster__chips">
            {ev.chips.map((c, i) => (
              <span key={c} className={i === 1 ? 'chip chip--hot' : 'chip'}>
                {c}
              </span>
            ))}
          </div>
          <span className="poster__cta">
            Garantir ingresso <i>→</i>
          </span>
        </div>
        <div className="poster__glare" />
      </div>
    </a>
  )
}
