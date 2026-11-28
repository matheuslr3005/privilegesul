import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { EVENTS } from '../data/events'
import { Emblem } from './Logo'

gsap.registerPlugin(ScrollTrigger)

/** Editorial agenda: one row per night, a floating preview follows the cursor. */
export function Events() {
  const root = useRef<HTMLElement>(null)
  const preview = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<number | null>(null)

  useGSAP(
    () => {
      gsap.from('.agenda__row', {
        opacity: 0,
        y: 40,
        stagger: 0.14,
        duration: 1.4,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.agenda__list', start: 'top 82%' },
      })
      gsap.from('.agenda__head > *', {
        opacity: 0,
        y: 30,
        stagger: 0.1,
        duration: 1.4,
        ease: 'expo.out',
        scrollTrigger: { trigger: root.current, start: 'top 65%' },
      })

      if (window.matchMedia('(hover: none)').matches) return
      const el = preview.current!
      const xTo = gsap.quickTo(el, 'x', { duration: 0.7, ease: 'power3' })
      const yTo = gsap.quickTo(el, 'y', { duration: 0.7, ease: 'power3' })
      const move = (e: PointerEvent) => {
        xTo(e.clientX + 36)
        yTo(e.clientY - 150)
      }
      window.addEventListener('pointermove', move)
      return () => window.removeEventListener('pointermove', move)
    },
    { scope: root },
  )

  return (
    <section id="agenda" className="agenda" data-scene ref={root}>
      <div className="agenda__head">
        <p className="eyebrow">Agenda</p>
        <h2 className="h2">
          Próximas <em>noites</em>
        </h2>
      </div>

      <ul className="agenda__list">
        {EVENTS.map((ev, i) => (
          <li key={ev.id} className="agenda__row" onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)}>
            <a href={ev.ticketUrl} data-cursor="hover">
              <span className="agenda__n">{String(i + 1).padStart(2, '0')}</span>
              <span className="agenda__title">{ev.title}</span>
              <span className="agenda__meta">
                <span>{ev.date}</span>
                <small>{ev.kicker}</small>
              </span>
              <span className="agenda__go" aria-hidden>
                →
              </span>
            </a>
          </li>
        ))}
      </ul>

      <a className="agenda__all" href="https://www.instagram.com/privilegesul/" target="_blank" rel="noreferrer" data-cursor="hover">
        Agenda completa no Instagram <i>↗</i>
      </a>

      {/* hover preview (placeholder art: swap for official posters) */}
      <div ref={preview} className={`agenda__preview ${hover !== null ? 'is-on' : ''}`} aria-hidden>
        {EVENTS.map((ev, i) => (
          <div key={ev.id} className={`prev prev--${ev.theme} ${hover === i ? 'is-active' : ''}`}>
            <Emblem className="prev__emblem" />
            <span className="prev__title">{ev.title}</span>
            <span className="prev__tag">{ev.tag}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
