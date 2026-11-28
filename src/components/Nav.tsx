import { useState } from 'react'
import { Emblem, Wordmark } from './Logo'
import { Magnetic } from './Magnetic'
import { lenis } from '../lib/useSmoothScroll'
import { toggleAudio } from '../lib/audio'
import { store } from '../lib/store'

const LINKS = [
  ['Eventos', '#eventos'],
  ['Experiência', '#experiencia'],
  ['Ingressos', '#ingressos'],
  ['Como chegar', '#local'],
]

export function Nav() {
  const [open, setOpen] = useState(false)
  const [sound, setSound] = useState(false)

  const go = (e: React.MouseEvent, href: string) => {
    e.preventDefault()
    setOpen(false)
    lenis?.scrollTo(href, { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) })
  }

  const onSound = async () => {
    await toggleAudio()
    setSound(store.soundOn)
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
            <span>{label}</span>
          </a>
        ))}
      </nav>

      <div className="nav__right">
        <button className={`sound ${sound ? 'is-on' : ''}`} onClick={onSound} aria-pressed={sound} data-cursor="hover">
          <i className="eq" aria-hidden><b /><b /><b /><b /></i>
          <span>{sound ? 'Som on' : 'Som off'}</span>
        </button>
        <Magnetic className="btn btn--solid nav__cta" href="#ingressos" onClick={(e: React.MouseEvent) => go(e, '#ingressos')} strength={0.25}>
          Ingressos
        </Magnetic>
        <button className={`burger ${open ? 'is-open' : ''}`} onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
          <span /><span />
        </button>
      </div>
    </header>
  )
}
