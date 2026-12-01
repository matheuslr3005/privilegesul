'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { HOTSPOTS, STOPS } from '../content/casa'
import { store } from '../lib/store'
import { lenis } from '../lib/useSmoothScroll'
import { track } from '../lib/analytics'
import type { CasaApi } from '../three/CasaScene'

gsap.registerPlugin(ScrollTrigger)

// 3D tour: only downloaded when the section is near the screen
const CasaScene = dynamic(() => import('../three/CasaScene'), { ssr: false })

const webglOK = () => {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/**
 * "A casa": guided 3D tour driven by scroll (sticky stage + camera path), with clickable hotspots tied to the ticket
 * sectors. Weak devices, reduced motion or no WebGL get the same panels over static renders of the model.
 */
export function Casa() {
  const root = useRef<HTMLElement>(null)
  const progress = useRef(0)
  const api = useRef<CasaApi | null>(null)
  const [stop, setStop] = useState(0)
  const [hot, setHot] = useState<string | null>(null)
  const [near, setNear] = useState(false)
  const pinEls = useRef<Record<string, HTMLElement | null>>({})
  const [visible, setVisible] = useState(false)
  const [mode, setMode] = useState<'3d' | 'static' | null>(null)
  const [mobile, setMobile] = useState(false)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const force = new URLSearchParams(location.search).get('casa')
    setMobile(window.innerWidth < 820)
    setMode(force === 'static' || reduced || store.lowPower || !webglOK() ? 'static' : '3d')
    if (process.env.NODE_ENV !== 'production') (window as unknown as { __casa: unknown }).__casa = { set: (p: number) => (progress.current = p), api }
  }, [])

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '900px 0px' })
    io.observe(root.current!)
    return () => io.disconnect()
  }, [])

  useGSAP(
    () => {
      const N = STOPS.length
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          progress.current = self.progress
          const i = Math.min(N - 1, Math.round(self.progress * (N - 1)))
          setStop((prev) => {
            if (prev !== i) setHot(null)
            return i
          })
        },
        onToggle: (self) => {
          setVisible(self.isActive)
          store.pauseMain = self.isActive // the tour owns the GPU while it is on screen
        },
        onEnter: () => {
          // a sector card asked to see its place in the tour
          if (store.casaStop >= 0 && root.current) {
            const top = root.current.getBoundingClientRect().top + window.scrollY
            const span = root.current.offsetHeight - window.innerHeight
            const y = top + (store.casaStop / (N - 1)) * span
            store.casaStop = -1
            lenis?.scrollTo(y, { duration: 1.6 })
          }
        },
      })
      gsap.from('.casa__head > *', { opacity: 0, y: 24, stagger: 0.08, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 60%' } })
      return () => {
        store.pauseMain = false
      }
    },
    { scope: root },
  )

  const current = STOPS[stop]
  const spots = HOTSPOTS.filter((h) => stop === STOPS.length - 1 || h.stop === stop)
  const active = HOTSPOTS.find((h) => h.id === hot)

  const wantTickets = (sector: string) => {
    track('select_content', null, { content_type: 'setor', item_id: sector })
    window.dispatchEvent(new CustomEvent('priv:sector', { detail: sector }))
  }

  return (
    <section id="casa" className="casa" data-scene ref={root}>
      <div className="casa__stick">
        <div className="casa__stage">
          {mode === '3d' && near && <CasaScene progress={progress} visible={visible} stop={stop} hot={hot} onHot={setHot} mobile={mobile} apiRef={api} pinEls={pinEls} />}
          {mode === '3d' && near && (
            <div className="casa__pins">
              {spots.map((h) => (
                <button key={h.id} ref={(el) => { pinEls.current[h.id] = el }} className={`pin ${hot === h.id ? 'is-on' : ''}`} onClick={() => setHot(hot === h.id ? null : h.id)} aria-label={`${h.label}: ver detalhes`} aria-expanded={hot === h.id}>
                  <i />
                  <span>{h.label}</span>
                </button>
              ))}
            </div>
          )}
          {mode === 'static' && (
            <div className="casa__static" aria-hidden>
              {STOPS.map((s, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={s.n} src={`/placeholder/casa/stop-${s.n}.jpg`} alt="" className={i === stop ? 'is-on' : ''} loading={i === 0 ? 'eager' : 'lazy'} decoding="async" />
              ))}
            </div>
          )}
          <div className="casa__shade" aria-hidden />
        </div>

        <div className="casa__ui">
          <div className="casa__head">
            <p className="eyebrow">A casa</p>
          </div>

          <div className="casa__panels" aria-live="polite">
            {STOPS.map((s, i) => (
              <article key={s.n} className={`casa__panel ${i === stop ? 'is-on' : i < stop ? 'is-past' : ''}`} aria-hidden={i !== stop}>
                <span className="casa__n">{s.n}</span>
                <h2 className="display casa__t">{s.title}</h2>
                <p className="casa__p">
                  {s.text.split('\n').map((l, k) => (
                    <span key={k}>{l}</span>
                  ))}
                </p>
              </article>
            ))}
            <div className="casa__dots" aria-hidden>
              {STOPS.map((_, i) => (
                <i key={i} className={i === stop ? 'is-on' : ''} />
              ))}
            </div>
          </div>

          {mode === 'static' && (
            <div className="casa__chips">
              {spots.map((h) => (
                <button key={h.id} className={`pin pin--chip ${hot === h.id ? 'is-on' : ''}`} onClick={() => setHot(hot === h.id ? null : h.id)} aria-expanded={hot === h.id}>
                  <i />
                  <span>{h.label}</span>
                </button>
              ))}
            </div>
          )}

          {active && (
            <aside className="casa__card" role="dialog" aria-label={active.label}>
              <button className="casa__x" onClick={() => setHot(null)} aria-label="Fechar">
                ×
              </button>
              <p className="eyebrow">{current.title}</p>
              <h3>{active.label}</h3>
              <p>{active.text}</p>
              {active.sector && (
                <button className="btn btn--solid" onClick={() => wantTickets(active.sector!)} data-cursor="hover">
                  Ver ingressos para este setor <i>→</i>
                </button>
              )}
            </aside>
          )}

          <p className="casa__note">
            Representação ilustrativa
            {stop === STOPS.length - 1 && mode === '3d' ? ' · arraste para girar' : ''}
          </p>
        </div>
      </div>
    </section>
  )
}
