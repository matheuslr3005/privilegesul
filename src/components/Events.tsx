import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { EVENTS, SEASON, VENUE, type EventItem } from '../data/events'
import { Emblem } from './Logo'
import { store } from '../lib/store'

gsap.registerPlugin(ScrollTrigger)

function Card({ ev, i }: { ev: EventItem; i: number }) {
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
    <a
      ref={ref}
      href={ev.ticketUrl}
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
    </a>
  )
}

/**
 * Real agenda of the "Semana de Réveillon 2027" as colour-coded poster cards,
 * horizontal scroll driven by a tall wrapper + sticky stage. Cards lean with scroll velocity.
 * TODO (cliente): swap typographic cards for official posters / photos.
 */
export function Events() {
  const wrap = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const count = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const w = wrap.current!
      const t = track.current!
      const dist = () => Math.max(0, t.scrollWidth - window.innerWidth)
      const size = () => {
        w.style.height = `${window.innerHeight + dist() * 1.1}px`
      }
      size()

      const tween = gsap.to(t, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: {
          trigger: w,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
          invalidateOnRefresh: true,
          onRefreshInit: size,
          onUpdate: (self) => {
            if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`
            if (count.current) count.current.textContent = String(Math.min(EVENTS.length, Math.floor(self.progress * EVENTS.length) + 1)).padStart(2, '0')
          },
        },
      })

      // cards lean with scroll velocity: kinetic feel
      const skew = gsap.quickSetter('.ev__in', 'skewX', 'deg') as (v: number) => void
      const tick = () => skew(gsap.utils.clamp(-6, 6, store.vel * -0.004))
      gsap.ticker.add(tick)

      gsap.from('.agenda__head > *', {
        y: 90,
        opacity: 0,
        stagger: 0.1,
        duration: 1.4,
        ease: 'expo.out',
        scrollTrigger: { trigger: w, start: 'top 60%' },
      })
      return () => {
        tween.kill()
        gsap.ticker.remove(tick)
      }
    },
    { scope: wrap },
  )

  return (
    <section id="agenda" className="agenda" data-scene ref={wrap}>
      <div className="agenda__stick">
        <div className="agenda__track" ref={track}>
          <div className="agenda__head">
            <p className="tag">
              <i /> Agenda oficial
            </p>
            <h2 className="display">
              Semana de
              <br />
              <span className="pink">Réveillon</span>
              <br />
              2027
            </h2>
            <p className="agenda__sub">
              {SEASON}: 7 noites, de 26 de dezembro a 2 de janeiro. Role para atravessar a semana.
            </p>
            <p className="agenda__credit">Com Heineken</p>
          </div>

          {EVENTS.map((ev, i) => (
            <Card key={ev.id} ev={ev} i={i} />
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

        <div className="agenda__prog" aria-hidden>
          <span className="agenda__count">
            <b ref={count}>01</b> / {String(EVENTS.length).padStart(2, '0')}
          </span>
          <span className="agenda__bar">
            <span ref={bar} />
          </span>
        </div>
      </div>
    </section>
  )
}
