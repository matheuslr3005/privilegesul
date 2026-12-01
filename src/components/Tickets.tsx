'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import { Countdown } from './Countdown'
import { Magnetic } from './Magnetic'
import { EVENTS, SEASON, fullTitle } from '../content/agenda'
import { HOTSPOTS, SECTORS, type SectorId } from '../content/casa'
import { useNextEvent } from '../lib/hooks'
import { ticketHref, waEvent } from '../lib/whatsapp'
import { track } from '../lib/analytics'
import { store } from '../lib/store'
import { lenis } from '../lib/useSmoothScroll'

gsap.registerPlugin(ScrollTrigger, SplitText)

/**
 * Night selector: chips with the 7 dates drive the artist, the flip countdown and the button.
 * Sector cards (Pista / VIP / Sidestage / Camarote) are linked to the hotspots of the 3D tour.
 */
export function Tickets() {
  const root = useRef<HTMLElement>(null)
  const next = useNextEvent()
  const [slug, setSlug] = useState<string | null>(null)
  const [sector, setSector] = useState<SectorId | null>(null)
  const ev = EVENTS.find((e) => e.slug === (slug ?? next.slug)) ?? next
  const t = ticketHref(ev)

  // a hotspot in the tour asks for tickets of one sector
  useEffect(() => {
    const on = (e: Event) => {
      const id = (e as CustomEvent<SectorId>).detail
      setSector(id)
      lenis?.scrollTo('#ingressos', { duration: 1.6 })
    }
    window.addEventListener('priv:sector', on)
    return () => window.removeEventListener('priv:sector', on)
  }, [])

  useGSAP(
    () => {
      const split = SplitText.create('.tix__title .ln', { type: 'lines', mask: 'lines' })
      gsap.from(split.lines, { yPercent: 110, stagger: 0.08, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 60%' } })
      gsap.from('.tix .fade', { y: 30, opacity: 0, stagger: 0.08, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.tix__chips', start: 'top 90%' } })
      return () => split.revert()
    },
    { scope: root },
  )

  const seeInTour = (id: SectorId) => {
    const h = HOTSPOTS.find((x) => x.sector === id)
    if (h) store.casaStop = h.stop
    lenis?.scrollTo('#casa', { duration: 1.6 })
  }

  return (
    <section id="ingressos" className="tix" data-scene ref={root}>
      <p className="eyebrow">Ingressos</p>
      <h2 className="tix__title display">
        <span className="ln">Garanta</span>
        <span className="ln ln--pink">o seu</span>
      </h2>

      <div className="tix__chips fade" role="tablist" aria-label="Escolha a noite">
        {EVENTS.map((e) => (
          <button
            key={e.slug}
            role="tab"
            aria-selected={e.slug === ev.slug}
            className={`tix__chip ${e.slug === ev.slug ? 'is-on' : ''}`}
            style={{ ['--c1' as string]: e.c1 }}
            onClick={() => setSlug(e.slug)}
            data-cursor="hover"
          >
            <b>{e.day}</b>
            <span>{e.month}</span>
          </button>
        ))}
      </div>

      <div className="tix__row fade" key={ev.slug}>
        <div className="tix__info">
          <p className="eyebrow">Começa em · {SEASON}</p>
          <p className="tix__name">{fullTitle(ev)}</p>
          <p className="tix__when">
            {ev.weekday}, {ev.day} de {ev.monthLong} · {ev.time}
          </p>
          <Countdown iso={ev.iso} big flip />
        </div>

        <div className="tix__cta">
          <Magnetic
            className="btn btn--solid tix__btn"
            href={t.href}
            target="_blank"
            rel="noreferrer"
            onClick={() => track('begin_checkout', 'InitiateCheckout', { item_id: ev.slug, item_name: ev.title, origin: 'ingressos', setor: sector ?? undefined })}
            strength={0.25}
          >
            Garantir ingresso <i>→</i>
          </Magnetic>
          <Link className="link" href={`/agenda/${ev.slug}`} data-cursor="hover">
            Ver a página da noite <i>→</i>
          </Link>
          {!ev.ticketConfirmed && <p className="small muted">Link de venda desta noite a confirmar: o botão abre o WhatsApp.</p>}
        </div>
      </div>

      <div className="tix__sectors fade">
        <p className="eyebrow">Setores</p>
        <div className="sectors">
          {SECTORS.map((s) => (
            <article key={s.id} className={`sector ${sector === s.id ? 'is-on' : ''}`}>
              <button className="sector__main" onClick={() => setSector(sector === s.id ? null : s.id)} aria-pressed={sector === s.id} data-cursor="hover">
                <h3>{s.name}</h3>
                <p>{s.short}</p>
              </button>
              <div className="sector__act">
                <button className="linkbtn" onClick={() => seeInTour(s.id)} data-cursor="hover">
                  Ver no tour 3D ↗
                </button>
                <a className="linkbtn" href={waEvent(ev, s.id === 'camarote' ? 'camarote' : 'ingresso')} target="_blank" rel="noreferrer" onClick={() => track('contact', 'Contact', { origin: 'setor', setor: s.id })}>
                  Consultar ↗
                </a>
              </div>
            </article>
          ))}
        </div>
        <p className="small muted">Valores e disponibilidade por setor: a confirmar com a casa.</p>
      </div>
    </section>
  )
}
