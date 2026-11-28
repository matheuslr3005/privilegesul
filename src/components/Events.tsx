import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { EVENTS } from '../data/events'
import { EventCard } from './EventCard'

gsap.registerPlugin(ScrollTrigger)

/**
 * Horizontal scroll driven by a tall wrapper + sticky stage (no pinning,
 * so the WebGL scene can keep reading plain document sections).
 */
export function Events() {
  const wrap = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const w = wrap.current!
      const t = track.current!
      const dist = () => Math.max(0, t.scrollWidth - window.innerWidth + 0)
      const size = () => {
        w.style.height = `${window.innerHeight + dist() * 1.15}px`
      }
      size()

      const tween = gsap.to(t, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: {
          trigger: w,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.5,
          invalidateOnRefresh: true,
          onRefreshInit: size,
          onUpdate: (self) => {
            if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`
          },
        },
      })

      gsap.from('.events__head > *', {
        y: 80,
        opacity: 0,
        stagger: 0.12,
        duration: 1.2,
        ease: 'expo.out',
        scrollTrigger: { trigger: w, start: 'top 60%' },
      })
      return () => {
        tween.kill()
      }
    },
    { scope: wrap },
  )

  return (
    <section id="eventos" className="events" data-scene ref={wrap}>
      <div className="events__stick">
        <div className="events__track" ref={track}>
          <div className="events__head">
            <p className="eyebrow">( Agenda )</p>
            <h2 className="h2">
              PRÓXIMAS
              <br />
              <span className="outline">NOITES</span>
            </h2>
            <p className="events__sub">Arraste o scroll. Cada noite, uma energia diferente.</p>
          </div>
          {EVENTS.map((ev, i) => (
            <EventCard ev={ev} index={i} key={ev.id} />
          ))}
          <a
            className="poster poster--more"
            href="https://www.instagram.com/privilegesul/"
            target="_blank"
            rel="noreferrer"
            data-cursor="card"
            data-cursor-label="Abrir"
          >
            <div className="poster__inner">
              <p className="eyebrow">( e tem mais )</p>
              <h3>
                VEJA A <br />
                AGENDA <br />
                COMPLETA
              </h3>
              <span className="poster__cta">
                @privilegesul <i>↗</i>
              </span>
            </div>
          </a>
        </div>
        <div className="events__prog" aria-hidden>
          <span ref={bar} />
        </div>
      </div>
    </section>
  )
}
