'use client'

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { EVENTS, type EventItem } from '../content/agenda'
import { store } from '../lib/store'
import { ArtistImage } from './ArtistImage'

/**
 * Line-up strip. It has a slow base drift; scroll speed adds to it and scrolling up reverses it.
 * Hover (desktop): the name turns pink and a thumbnail follows the cursor. Static with reduced motion.
 */
export function Marquee() {
  const root = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const thumb = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<EventItem | null>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = track.current!
    let x = 0
    let dir = -1
    let boost = 0
    const base = 38 // px/s drift when the page is still
    const tick = (_t: number, dt: number) => {
      const v = store.vel
      if (Math.abs(v) > 0.6) dir = v > 0 ? -1 : 1 // follow the scroll direction
      boost += (Math.min(Math.abs(v), 90) * 26 - boost) * 0.12
      x += dir * (base + boost) * (dt / 1000)
      const half = el.scrollWidth / 2
      if (half > 0) {
        if (x <= -half) x += half
        if (x > 0) x -= half
      }
      el.style.transform = `translate3d(${x.toFixed(1)}px,0,0) skewX(${(dir * Math.min(boost / 200, 4) * -1).toFixed(2)}deg)`
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])

  // thumbnail follows the cursor (desktop only)
  useEffect(() => {
    if (window.matchMedia('(hover: none)').matches) return
    const el = thumb.current!
    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' })
    const move = (e: PointerEvent) => {
      xTo(e.clientX + 24)
      yTo(e.clientY - 120)
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [])

  const names = EVENTS
  const row = [...names, ...names].map((ev, i) => (
    <span key={i} className={`marquee__item ${hover?.slug === ev.slug ? 'is-hot' : ''}`} onPointerEnter={() => setHover(ev)} onPointerLeave={() => setHover(null)} data-cursor="hover">
      {ev.title}
      <i />
    </span>
  ))
  return (
    <div className="marquee" ref={root} aria-label={`Semana de Réveillon: ${names.map((n) => n.title).join(', ')}`}>
      <div className="marquee__track" ref={track} aria-hidden>
        {row}
        {row}
      </div>
      <div className={`marquee__thumb ${hover ? 'is-on' : ''}`} ref={thumb} aria-hidden>
        {hover && <ArtistImage ev={hover} />}
      </div>
    </div>
  )
}
