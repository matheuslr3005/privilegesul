'use client'

import { useEffect, useState } from 'react'
import gsap from 'gsap'
import { store } from '../lib/store'
import { lenis } from '../lib/useSmoothScroll'

// section index (data-scene order) -> tick index
const TICKS = [
  ['#top', 'Início'],
  ['#agenda', 'Agenda'],
  ['#casa', 'A casa'],
  ['#ingressos', 'Ingressos'],
  ['#aniversarios', 'Aniversários'],
  ['#lista', 'Lista'],
  ['#local', 'Local'],
  ['#rede', 'Rede'],
]
// data-scene order: hero, manifesto, agenda, casa, ingressos, aniversários, lista, local, rede, rodapé
const MAP = [0, 0, 1, 2, 3, 4, 5, 6, 7, 7]

/** Thin vertical progress ticks on the left edge (desktop only). */
export function SideNav() {
  const [active, setActive] = useState(0)

  useEffect(() => {
    let last = 0
    const tick = () => {
      const i = MAP[Math.min(MAP.length - 1, Math.floor(store.s + 0.0001))]
      if (i !== last) {
        last = i
        setActive(i)
      }
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])

  return (
    <nav className="side" aria-label="Seções">
      {TICKS.map(([href, label], i) => (
        <a
          key={href}
          href={href}
          className={i === active ? 'is-active' : i < active ? 'is-past' : ''}
          onClick={(e) => {
            e.preventDefault()
            lenis?.scrollTo(href, { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) })
          }}
          aria-label={label}
          data-cursor="hover"
        >
          <i />
          <span>{label}</span>
        </a>
      ))}
    </nav>
  )
}
