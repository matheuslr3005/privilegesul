'use client'

import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { EVENTS } from '../data/events'
import { store } from '../lib/store'

gsap.registerPlugin(ScrollTrigger)

/**
 * Contained marquee: the strip never moves on its own. Its position is tied to scroll progress,
 * it leans with scroll velocity, and it is static when the page is still (or with reduced motion).
 * Content is the real line-up, nothing else.
 */
export function Marquee() {
  const root = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const el = track.current!
      const move = gsap.fromTo(
        el,
        { xPercent: 0 },
        {
          xPercent: -50,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
        },
      )
      const skew = gsap.quickSetter(el, 'skewX', 'deg') as (v: number) => void
      const tick = () => skew(gsap.utils.clamp(-5, 5, store.vel * -0.003))
      gsap.ticker.add(tick)
      return () => {
        move.kill()
        gsap.ticker.remove(tick)
      }
    },
    { scope: root },
  )

  const names = EVENTS.map((e) => e.title)
  const row = [...names, ...names].map((n, i) => (
    <span key={i} className="marquee__item">
      {n}
      <i />
    </span>
  ))
  return (
    <div className="marquee" ref={root} aria-label={`Semana de Réveillon: ${names.join(', ')}`}>
      <div className="marquee__track" ref={track} aria-hidden>
        {row}
        {row}
      </div>
    </div>
  )
}
