'use client'

import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { BRASIL, UNITS } from '../content/rede'

gsap.registerPlugin(ScrollTrigger)

/** Rede Privilège: four pins light up in chronological order on a stylised map of Brazil. */
export function Rede() {
  const root = useRef<HTMLElement>(null)
  const [open, setOpen] = useState<string | null>('xangrila')
  const years = useRef<HTMLSpanElement>(null)
  const clubs = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const pins = gsap.utils.toArray<HTMLElement>('.rede__pin')
      if (reduced) {
        if (years.current) years.current.textContent = '25'
        if (clubs.current) clubs.current.textContent = '4'
        return
      }
      gsap.set(pins, { scale: 0, opacity: 0 })
      gsap.set('.rede__link', { strokeDashoffset: (_i, el) => (el as SVGGeometryElement).getTotalLength?.() ?? 400, strokeDasharray: (_i, el) => (el as SVGGeometryElement).getTotalLength?.() ?? 400 })
      const n = { y: 0, c: 0 }
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 60%', once: true } })
      tl.from('.rede__path', { opacity: 0, duration: 1.2, ease: 'power2.out' })
      UNITS.forEach((u, i) => {
        tl.to(pins[i], { scale: 1, opacity: 1, duration: 0.7, ease: 'back.out(2.2)' }, 0.5 + i * 0.7)
        if (i > 0) tl.to(`.rede__link-${i}`, { strokeDashoffset: 0, duration: 0.7, ease: 'power2.inOut' }, 0.4 + i * 0.7)
        tl.call(() => setOpen(u.id), [], 0.6 + i * 0.7)
      })
      tl.to(n, { y: 25, c: 4, duration: 2.6, ease: 'power2.out', onUpdate: () => { if (years.current) years.current.textContent = String(Math.round(n.y)); if (clubs.current) clubs.current.textContent = String(Math.round(n.c)) } }, 0.4)
      gsap.from('.rede .fade', { opacity: 0, y: 40, stagger: 0.1, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 70%' } })
    },
    { scope: root },
  )

  const cur = UNITS.find((u) => u.id === open)

  return (
    <section id="rede" className="rede" data-scene ref={root}>
      <div className="rede__copy">
        <p className="eyebrow fade">Rede Privilège</p>
        <h2 className="display fade">
          Uma história que começou em <span className="pink">1999.</span>
        </h2>
        <p className="rede__p fade">No verão, ela acontece aqui.</p>
        <p className="rede__count fade" aria-label="Mais de 25 anos, 4 clubs">
          <span>
            <b ref={years}>25</b>
            <i>+</i> anos
          </span>
          <span>
            <b ref={clubs}>4</b> clubs
          </span>
        </p>
        <div className="rede__info fade" aria-live="polite">
          {cur && (
            <>
              <p className="eyebrow">{cur.year}</p>
              <h3>
                {cur.city}, {cur.uf}
              </h3>
              <a className="link" href={cur.instagram} target="_blank" rel="noreferrer" data-cursor="hover">
                Instagram <i>↗</i>
              </a>
            </>
          )}
        </div>
      </div>

      <div className="rede__map fade" style={{ aspectRatio: `${BRASIL.w} / ${BRASIL.h}` }}>
        <svg viewBox={`0 0 ${BRASIL.w} ${BRASIL.h}`} className="rede__svg" role="img" aria-label="Mapa estilizado do Brasil com as unidades Privilège">
          <path className="rede__path" d={BRASIL.path} />
          {UNITS.slice(1).map((u, i) => {
            const a = UNITS[i]
            return <path key={u.id} className={`rede__link rede__link-${i + 1}`} d={`M${a.x} ${a.y} Q${(a.x + u.x) / 2 - 40} ${(a.y + u.y) / 2 - 30} ${u.x} ${u.y}`} fill="none" />
          })}
        </svg>
        {UNITS.map((u) => (
          <button
            key={u.id}
            className={`rede__pin rede__pin--${u.id} ${u.here ? 'is-here' : ''} ${open === u.id ? 'is-on' : ''}`}
            style={{ left: `${(u.x / BRASIL.w) * 100}%`, top: `${(u.y / BRASIL.h) * 100}%` }}
            onClick={() => setOpen(u.id)}
            onFocus={() => setOpen(u.id)}
            aria-label={`${u.city}, ${u.year}`}
            aria-pressed={open === u.id}
            data-cursor="hover"
          >
            <i />
            <span>
              {u.city} <small>{u.year}</small>
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}
