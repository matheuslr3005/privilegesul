import { useState } from 'react'
import { Emblem, Wordmark } from './Logo'
import { Magnetic } from './Magnetic'
import { lenis } from '../lib/useSmoothScroll'

const LINKS = [
  ['Agenda', '#agenda'],
  ['A casa', '#casa'],
  ['Ingressos', '#ingressos'],
  ['Localização', '#local'],
]

export function Nav() {
  const [open, setOpen] = useState(false)

  const go = (e: React.MouseEvent, href: string) => {
    e.preventDefault()
    setOpen(false)
    lenis?.scrollTo(href, { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) })
  }

  return (
    <header className="nav">
      <a href="#top" className="nav__brand" onClick={(e) => go(e, '#top')} aria-label="Privilège — início">
        <Emblem className="nav__emblem" />
        <Wordmark />
      </a>

      <nav className={`nav__links ${open ? 'is-open' : ''}`} aria-label="Principal">
        {LINKS.map(([label, href]) => (
          <a key={href} href={href} onClick={(e) => go(e, href)} data-cursor="hover">
            {label}
          </a>
        ))}
      </nav>

      <div className="nav__right">
        <Magnetic className="btn btn--line nav__cta" href="#ingressos" onClick={(e: React.MouseEvent) => go(e, '#ingressos')} strength={0.2}>
          Reservar
        </Magnetic>
        <button className={`burger ${open ? 'is-open' : ''}`} onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
          <span />
          <span />
        </button>
      </div>
    </header>
  )
}
