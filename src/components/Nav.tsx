import { useEffect, useState } from 'react'
import { Emblem, Wordmark } from './Logo'
import { Magnetic } from './Magnetic'
import { lenis } from '../lib/useSmoothScroll'
import { NEXT } from '../data/events'

const LINKS = [
  ['Agenda', '#agenda'],
  ['A casa', '#casa'],
  ['Ingressos', '#ingressos'],
  ['Lista', '#lista'],
  ['Localização', '#local'],
]

/** Minimal bar: round menu button, centered mark, ticket pill. Full-screen menu holds the links. */
export function Nav() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    lenis?.stop()
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', esc)
    return () => {
      lenis?.start()
      window.removeEventListener('keydown', esc)
    }
  }, [open])

  const go = (e: React.MouseEvent, href: string) => {
    e.preventDefault()
    setOpen(false)
    window.setTimeout(() => lenis?.scrollTo(href, { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) }), open ? 350 : 0)
  }

  return (
    <>
      <header className="nav">
        <button className={`round nav__menu ${open ? 'is-open' : ''}`} onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open} data-cursor="hover">
          <span />
          <span />
        </button>

        <a href="#top" className="nav__brand" onClick={(e) => go(e, '#top')} aria-label="Privilège — início">
          <Emblem className="nav__emblem" />
          <Wordmark />
        </a>

        <Magnetic className="btn btn--line nav__cta" href="#ingressos" onClick={(e: React.MouseEvent) => go(e, '#ingressos')} strength={0.2}>
          Garantir ingresso
        </Magnetic>
      </header>

      <div className={`menu ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        <nav className="menu__links" aria-label="Principal">
          {LINKS.map(([label, href], i) => (
            <a key={href} href={href} onClick={(e) => go(e, href)} data-cursor="hover" style={{ ['--i' as string]: i }}>
              <small>{String(i + 1).padStart(2, '0')}</small>
              <span>{label}</span>
            </a>
          ))}
        </nav>
        <div className="menu__side">
          <div>
            <p className="eyebrow">Próxima noite</p>
            <p className="menu__ev">
              {NEXT.title} · {NEXT.day} {NEXT.month}
            </p>
            <p className="menu__muted">
              {NEXT.weekday}, {NEXT.time}
            </p>
          </div>
          <div>
            <p className="eyebrow">Localização</p>
            <p className="menu__ev">Estrada do Mar (RS 389), Xangri-lá — RS</p>
          </div>
          <a href="https://www.instagram.com/privilegesul/" target="_blank" rel="noreferrer" className="menu__ig" data-cursor="hover">
            @privilegesul ↗
          </a>
        </div>
      </div>
    </>
  )
}
