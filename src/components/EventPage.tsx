'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { Countdown } from './Countdown'
import { Magnetic } from './Magnetic'
import { Emblem } from './Logo'
import { SITE, SEASON, VENUE, type EventItem } from '../content/agenda'
import { ticketHref, waEvent } from '../lib/whatsapp'
import { track } from '../lib/analytics'
import { store } from '../lib/store'

/** Event page template. Everything shown here is confirmed data; unknowns (sectors, prices) stay out until the house sends them. */
export function EventPage({ ev, others }: { ev: EventItem; others: EventItem[] }) {
  const root = useRef<HTMLElement>(null)
  const t = ticketHref(ev)

  useEffect(() => {
    store.accent = ev.c1
    track('view_item', 'ViewContent', { item_id: ev.slug, item_name: ev.title })
    return () => {
      store.accent = '#e5017e'
    }
  }, [ev])

  useGSAP(
    () => {
      gsap.from('.evp .fade', { y: 40, opacity: 0, stagger: 0.09, duration: 1.3, ease: 'expo.out', delay: 0.1 })
    },
    { scope: root, dependencies: [ev.slug] },
  )

  const buy = () => track('begin_checkout', 'InitiateCheckout', { item_id: ev.slug, item_name: ev.title })
  const chat = () => track('contact', 'Contact', { origin: 'evento', item_id: ev.slug })

  return (
    <article className="evp" ref={root} data-scene style={{ ['--c1' as string]: ev.c1, ['--c2' as string]: ev.c2, ['--on' as string]: ev.on }}>
      <div className="evp__grid">
        <div className="evp__poster fade">
          <div className="evp__poster-in">
            <span className="evp__wd">{ev.weekday}</span>
            <div className="evp__day" aria-hidden>
              <b>{ev.day}</b>
              <span>
                {ev.month}
                <small>{ev.time}</small>
              </span>
            </div>
            <Emblem className="evp__emblem" />
          </div>
        </div>

        <div className="evp__info">
          <p className="tag fade">
            <i /> {SEASON}
          </p>
          <h1 className="display evp__title fade">{ev.title}</h1>
          <p className="evp__when fade">
            {ev.weekday}, {ev.day} de {ev.monthLong} · {ev.time}
          </p>
          {ev.lineup && <p className="evp__lineup fade">{ev.lineup}</p>}
          {ev.note && <p className="evp__lineup fade">{ev.note}</p>}

          <div className="fade">
            <Countdown iso={ev.iso} />
          </div>

          <div className="evp__cta fade">
            <Magnetic className="btn btn--solid" href={t.href} target="_blank" rel="noreferrer" onClick={buy} strength={0.2}>
              Garantir ingresso <i>→</i>
            </Magnetic>
            <Magnetic className="btn btn--line" href={waEvent(ev, 'camarote')} target="_blank" rel="noreferrer" onClick={chat} strength={0.2}>
              Camarote no WhatsApp
            </Magnetic>
          </div>

          <dl className="evp__facts fade">
            <div><dt>Local</dt><dd>{VENUE} · {SITE.address}</dd></div>
            <div><dt>Classificação</dt><dd>18 anos</dd></div>
            <div><dt>Compartilhar</dt><dd><button className="linkbtn" data-cursor="hover" onClick={() => shareEvent(ev)}>Enviar para os amigos ↗</button></dd></div>
          </dl>
        </div>
      </div>

      <div className="evp__more">
        <p className="eyebrow">Outras noites da semana</p>
        <div className="evp__chips">
          {others.map((o) => (
            <Link key={o.slug} href={`/agenda/${o.slug}`} className="evp__chip" style={{ ['--c1' as string]: o.c1 }} data-cursor="hover">
              <b>{o.day}</b>
              <span>{o.title}</span>
            </Link>
          ))}
        </div>
        <Link className="link" href="/agenda" data-cursor="hover">
          Agenda completa <i>→</i>
        </Link>
      </div>

      <div className="stickybar">
        <div>
          <b>{ev.title}</b>
          <span>
            {ev.day} {ev.month} · {ev.time}
          </span>
        </div>
        <a className="btn btn--solid" href={t.href} target="_blank" rel="noreferrer" onClick={buy}>
          Ingresso →
        </a>
      </div>
    </article>
  )
}

async function shareEvent(ev: EventItem) {
  const url = `${window.location.origin}/agenda/${ev.slug}`
  const text = `${ev.title} · ${ev.weekday}, ${ev.day} ${ev.month} · Privilège Sul`
  const canShare = typeof navigator.share === 'function'
  try {
    if (canShare) await navigator.share({ title: ev.title, text, url })
    else await navigator.clipboard.writeText(`${text} ${url}`)
    track('share', null, { method: canShare ? 'native' : 'copy', item_id: ev.slug })
  } catch {
    /* user cancelled */
  }
}
