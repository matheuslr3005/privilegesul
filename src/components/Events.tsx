'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { EVENTS, SEASON, VENUE, type EventItem } from '../data/events'
import { Emblem } from './Logo'
import { store } from '../lib/store'
import { FEATURES } from '../lib/features'

gsap.registerPlugin(ScrollTrigger)

export function EventCardLink({ ev, i }: { ev: EventItem; i: number }) {
  const ref = useRef<HTMLAnchorElement>(null)
  const move = (e: React.PointerEvent) => {
    const el = ref.current!
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    el.style.setProperty('--ry', `${(x - 0.5) * 12}deg`)
    el.style.setProperty('--rx', `${(0.5 - y) * 9}deg`)
    el.style.setProperty('--gx', `${x * 100}%`)
    el.style.setProperty('--gy', `${y * 100}%`)
  }
  const leave = () => {
    ref.current!.style.setProperty('--rx', '0deg')
    ref.current!.style.setProperty('--ry', '0deg')
  }
  return (
    <Link
      ref={ref}
      href={`/agenda/${ev.slug}`}
      className="ev"
      style={{ ['--c1' as string]: ev.c1, ['--c2' as string]: ev.c2, ['--on' as string]: ev.on }}
      onPointerMove={move}
      onPointerLeave={leave}
      data-cursor="card"
      data-cursor-label="Ingressos"
    >
      <div className="ev__in">
        <div className="ev__top">
          <span className="ev__wd">{ev.weekday}</span>
          <span className="ev__n">{String(i + 1).padStart(2, '0')}</span>
        </div>
        <div className="ev__day" aria-hidden>
          <b>{ev.day}</b>
          <span>
            {ev.month}
            <small>{ev.time}</small>
          </span>
        </div>
        <div className="ev__bot">
          <h3 className="ev__title">{ev.title}</h3>
          {ev.lineup && <p className="ev__lineup">{ev.lineup}</p>}
          {ev.note && <p className="ev__lineup">{ev.note}</p>}
          <div className="ev__row">
            <span className="ev__venue">
              <Emblem className="ev__emblem" /> {VENUE}
            </span>
            <span className="ev__cta">
              Ingressos <i>→</i>
            </span>
          </div>
        </div>
        <div className="ev__glare" />
      </div>
    </Link>
  )
}

/**
 * Real agenda of the "Semana de Réveillon 2027" as colour-coded poster cards.
 * Navigated with arrows (and keys / drag / swipe): the page scrolls normally, so the whole week stays reachable.
 * TODO (cliente): swap typographic cards for official posters / photos.
 */
export function Events() {
  const root = useRef<HTMLElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const [idx, setIdx] = useState(0)
  const [edge, setEdge] = useState({ start: true, end: false })
  const drag = useRef({ down: false, x: 0, left: 0, moved: false })

  const step = () => {
    const el = scroller.current!
    const card = el.querySelector<HTMLElement>('.ev')!
    const gap = parseFloat(getComputedStyle(el).columnGap || '16')
    return card.offsetWidth + gap
  }
  const go = (dir: 1 | -1) => scroller.current?.scrollBy({ left: dir * step(), behavior: 'smooth' })

  const onScroll = () => {
    const el = scroller.current!
    setIdx(Math.min(EVENTS.length - 1, Math.round(el.scrollLeft / step())))
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 })
  }

  useGSAP(
    () => {
      gsap.from('.agenda__head > *', {
        opacity: 0,
        y: 60,
        stagger: 0.1,
        duration: 1.4,
        ease: 'expo.out',
        scrollTrigger: { trigger: root.current, start: 'top 65%' },
      })
      gsap.from('.ev', {
        opacity: 0,
        x: 120,
        stagger: 0.09,
        duration: 1.4,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.agenda__scroll', start: 'top 85%' },
      })

      // contained "light": one thin pink sweep when the agenda (the dance floor) comes in. No flicker, no strobe.
      if (FEATURES.light && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        ScrollTrigger.create({
          trigger: root.current,
          start: 'top 65%',
          once: true,
          onEnter: () => {
            gsap
              .timeline()
              .fromTo(store, { streakX: -0.25 }, { streakX: 1.25, duration: 1.8, ease: 'power2.inOut' }, 0)
              .to(store, { streak: 1, duration: 0.5, ease: 'power2.out' }, 0)
              .to(store, { streak: 0, duration: 0.9, ease: 'power2.in' }, 1)
          },
        })
      }

      // arrow keys while the section is on screen
      let visible = false
      const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.35 })
      io.observe(root.current!)
      const key = (e: KeyboardEvent) => {
        if (!visible) return
        if (e.key === 'ArrowRight') go(1)
        if (e.key === 'ArrowLeft') go(-1)
      }
      window.addEventListener('keydown', key)
      onScroll()
      return () => {
        io.disconnect()
        window.removeEventListener('keydown', key)
      }
    },
    { scope: root },
  )

  // mouse drag-to-scroll (touch uses native scrolling)
  const down = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    drag.current = { down: true, x: e.clientX, left: scroller.current!.scrollLeft, moved: false }
  }
  const move = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d.down) return
    const dx = e.clientX - d.x
    if (Math.abs(dx) > 5) d.moved = true
    scroller.current!.scrollLeft = d.left - dx
  }
  const up = () => {
    drag.current.down = false
  }
  const swallowClick = (e: React.MouseEvent) => {
    if (drag.current.moved) {
      e.preventDefault()
      drag.current.moved = false
    }
  }

  return (
    <section id="agenda" className="agenda" data-scene ref={root}>
      <div className="agenda__head">
        <div className="agenda__title">
          <p className="tag">
            <i /> Agenda oficial · Com Heineken
          </p>
          <h2 className="display">
            Semana de <span className="pink">Réveillon</span> 2027
          </h2>
          <p className="agenda__sub">{SEASON}: 7 noites, de 26 de dezembro a 2 de janeiro.</p>
        </div>

        <div className="agenda__nav">
          <span className="agenda__count">
            <b>{String(idx + 1).padStart(2, '0')}</b> / {String(EVENTS.length).padStart(2, '0')}
          </span>
          <button className="round arrow" onClick={() => go(-1)} disabled={edge.start} aria-label="Evento anterior" data-cursor="hover">
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button className="round arrow" onClick={() => go(1)} disabled={edge.end} aria-label="Próximo evento" data-cursor="hover">
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      <div
        className="agenda__scroll"
        ref={scroller}
        onScroll={onScroll}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerLeave={up}
        onClickCapture={swallowClick}
       
      >
        {EVENTS.map((ev, i) => (
          <EventCardLink key={ev.id} ev={ev} i={i} />
        ))}
        <a className="ev ev--all" href="https://www.instagram.com/privilegesul/" target="_blank" rel="noreferrer" data-cursor="card" data-cursor-label="Abrir">
          <div className="ev__in">
            <p className="tag">
              <i /> E tem mais
            </p>
            <h3 className="display">
              Agenda
              <br />
              completa
            </h3>
            <span className="ev__cta">
              @privilegesul <i>↗</i>
            </span>
          </div>
        </a>
      </div>
    </section>
  )
}
