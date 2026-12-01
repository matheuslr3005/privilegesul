'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { EVENTS, SEASON, SPONSOR, VENUE, fullTitle, type EventItem } from '../content/agenda'
import { Emblem } from './Logo'
import { ArtistImage } from './ArtistImage'
import { store } from '../lib/store'
import { ticketHref } from '../lib/whatsapp'
import { track } from '../lib/analytics'

gsap.registerPlugin(ScrollTrigger)

export function EventCardLink({ ev, i }: { ev: EventItem; i: number }) {
  const ref = useRef<HTMLElement>(null)
  const t = ticketHref(ev)
  const move = (e: React.PointerEvent) => {
    const el = ref.current!
    const r = el.getBoundingClientRect()
    el.style.setProperty('--gx', `${((e.clientX - r.left) / r.width) * 100}%`)
    el.style.setProperty('--gy', `${((e.clientY - r.top) / r.height) * 100}%`)
  }
  return (
    <article
      ref={ref}
      className="ev"
      style={{ ['--c1' as string]: ev.c1, ['--c2' as string]: ev.c2, ['--on' as string]: ev.on }}
      onPointerMove={move}
      data-i={i}
    >
      <Link href={`/agenda/${ev.slug}`} className="ev__main" aria-label={`${fullTitle(ev)}, ${ev.weekday}, ${ev.day} de ${ev.monthLong}, ${ev.time}`} data-cursor="card" data-cursor-label="Ver">
        <div className="ev__in">
          <ArtistImage ev={ev} className="ev__art" />
          <div className="ev__shade" />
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
            {ev.presenter && <p className="ev__pres">{ev.presenter} ::</p>}
            <h3 className="ev__title">{ev.title}</h3>
            {ev.lineup && <p className="ev__lineup">{ev.lineup}</p>}
            {ev.note && <p className="ev__lineup">{ev.note}</p>}
            <div className="ev__row">
              <span className="ev__venue">
                <Emblem className="ev__emblem" /> {VENUE}
              </span>
            </div>
          </div>
          <div className="ev__glare" />
        </div>
      </Link>
      {/* revealed on hover / focus. MOCK: valores do lote e selo vêm de content/agenda.ts */}
      <div className="ev__foot">
        <div className="ev__lote">
          <span>{ev.lote}</span>
          {ev.badge && <em>{ev.badge}</em>}
        </div>
        <a
          className="ev__buy"
          href={t.href}
          target="_blank"
          rel="noreferrer"
          onClick={() => track('begin_checkout', 'InitiateCheckout', { item_id: ev.slug, item_name: ev.title, origin: 'agenda' })}
        >
          Ingressos <i>→</i>
        </a>
      </div>
    </article>
  )
}

/**
 * Agenda carousel. Desktop: mouse drag with inertia. Mobile: native swipe with snap. Arrows, keys and the 01/07 counter
 * stay in sync. The room takes the colour of the active night (store.accent, eased in the shader).
 */
export function Events() {
  const root = useRef<HTMLElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const [idx, setIdx] = useState(0)
  const [edge, setEdge] = useState({ start: true, end: false })
  const drag = useRef({ down: false, x: 0, left: 0, moved: false, lastX: 0, lastT: 0, v: 0 })

  const step = () => {
    const el = scroller.current!
    const card = el.querySelector<HTMLElement>('.ev')!
    const gap = parseFloat(getComputedStyle(el).columnGap || '16')
    return card.offsetWidth + gap
  }
  const go = (dir: 1 | -1) => scroller.current?.scrollBy({ left: dir * step(), behavior: 'smooth' })

  const sync = () => {
    const el = scroller.current!
    const i = Math.min(EVENTS.length - 1, Math.max(0, Math.round(el.scrollLeft / step())))
    setIdx(i)
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 })
  }

  // the active night colours the room while the agenda is on screen
  useEffect(() => {
    store.accent = EVENTS[idx].c1
  }, [idx])

  useGSAP(
    () => {
      gsap.from('.agenda__head > *', { opacity: 0, y: 60, stagger: 0.08, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 65%' } })
      gsap.from('.ev', { opacity: 0, x: 120, stagger: 0.07, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.agenda__scroll', start: 'top 85%' } })
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top 70%',
        end: 'bottom 30%',
        onToggle: (self) => gsap.to(store, { accentMix: self.isActive ? 0.9 : 0, duration: 0.6, ease: 'power2.inOut' }),
      })

      let visible = false
      const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting), { threshold: 0.35 })
      io.observe(root.current!)
      const key = (e: KeyboardEvent) => {
        if (!visible) return
        if (e.key === 'ArrowRight') go(1)
        if (e.key === 'ArrowLeft') go(-1)
      }
      window.addEventListener('keydown', key)
      sync()
      return () => {
        io.disconnect()
        window.removeEventListener('keydown', key)
        store.accentMix = 0
      }
    },
    { scope: root },
  )

  // desktop: drag with inertia (touch keeps native scrolling + snap)
  const down = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const el = scroller.current!
    gsap.killTweensOf(el)
    el.style.scrollSnapType = 'none'
    Object.assign(drag.current, { down: true, x: e.clientX, left: el.scrollLeft, moved: false, lastX: e.clientX, lastT: performance.now(), v: 0 })
  }
  const move = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d.down) return
    const el = scroller.current!
    const dx = e.clientX - d.x
    if (Math.abs(dx) > 5) d.moved = true
    el.scrollLeft = d.left - dx
    const now = performance.now()
    d.v = (e.clientX - d.lastX) / Math.max(1, now - d.lastT)
    d.lastX = e.clientX
    d.lastT = now
  }
  const up = () => {
    const d = drag.current
    if (!d.down) return
    d.down = false
    const el = scroller.current!
    const s = step()
    const projected = el.scrollLeft - d.v * 420 // momentum
    const target = Math.max(0, Math.min(el.scrollWidth - el.clientWidth, Math.round(projected / s) * s))
    gsap.to(el, { scrollLeft: target, duration: 0.9, ease: 'power3.out', onComplete: () => (el.style.scrollSnapType = '') })
  }
  const swallowClick = (e: React.MouseEvent) => {
    if (drag.current.moved) {
      e.preventDefault()
      e.stopPropagation()
      drag.current.moved = false
    }
  }

  return (
    <section id="agenda" className="agenda" data-scene ref={root}>
      <div className="agenda__head">
        <div className="agenda__title">
          <p className="tag">
            <i /> Agenda oficial{SPONSOR ? ` · Com ${SPONSOR}` : ''}
          </p>
          <h2 className="display">
            Semana de <span className="pink">Réveillon</span> 2027
          </h2>
          <p className="agenda__sub">{SEASON}: 7 noites, de 26 de dezembro a 2 de janeiro.</p>
        </div>

        <div className="agenda__nav">
          <span className="agenda__count" aria-live="polite">
            <b>{String(idx + 1).padStart(2, '0')}</b> / {String(EVENTS.length).padStart(2, '0')}
          </span>
          <button className="round arrow" onClick={() => go(-1)} disabled={edge.start} aria-label="Noite anterior" data-cursor="hover">
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button className="round arrow" onClick={() => go(1)} disabled={edge.end} aria-label="Próxima noite" data-cursor="hover">
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      <div
        className="agenda__scroll"
        ref={scroller}
        onScroll={sync}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerLeave={up}
        onClickCapture={swallowClick}
        tabIndex={0}
        role="region"
        aria-label="Noites da Semana de Réveillon 2027"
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
