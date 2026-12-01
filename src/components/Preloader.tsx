'use client'

import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { Emblem } from './Logo'
import { store } from '../lib/store'

type Props = { onDone: () => void }

/**
 * Opening = the dance floor lights coming on.
 *  black → the symbol draws itself → a controlled strobe (3 flashes, never faster than 3 Hz) → the room lights up → site.
 * ~2.5 s the first time, ~1.4 s on return visits, no strobe with prefers-reduced-motion. "Pular" skips.
 */
export function Preloader({ onDone }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const counter = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const html = document.documentElement
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      let seen = false
      try {
        seen = sessionStorage.getItem('priv_seen') === '1'
      } catch {
        /* private mode */
      }
      html.classList.add('is-cine')
      store.lights = 0
      store.flash = 0

      const oval = q('.lg-oval')[0] as unknown as SVGGeometryElement
      const p = q('.lg-p')[0] as unknown as SVGElement
      const len = oval.getTotalLength()
      gsap.set(oval, { strokeDasharray: len, strokeDashoffset: len, fill: 'rgba(255,255,255,0)', strokeWidth: 1.1 })
      gsap.set(p, { opacity: 0, clipPath: 'inset(100% 0 0 0)' })
      gsap.set(q('.pre__ui > *'), { opacity: 0 })

      let done = false
      let tl: gsap.core.Timeline | null = null
      const handoff = () => {
        if (done) return
        done = true
        onDone()
      }
      const finish = () => {
        store.lights = 1
        store.flash = 0
        html.classList.remove('is-cine')
        if (root.current) root.current.style.display = 'none'
        try {
          sessionStorage.setItem('priv_seen', '1')
        } catch {
          /* ignore */
        }
        handoff()
      }

      const n = { v: 0 }
      const build = () => {
        const t = gsap.timeline({ onComplete: finish, paused: true })
        t.to(q('.pre__ui > *'), { opacity: 1, duration: 0.5, stagger: 0.08 }, 0)
          .to(oval, { strokeDashoffset: 0, duration: 1.0, ease: 'power2.inOut' }, 0.1)
          .to(oval, { fill: 'rgba(255,255,255,1)', strokeWidth: 0, duration: 0.45, ease: 'power2.out' }, 0.85)
          .to(p, { opacity: 1, clipPath: 'inset(0% 0 0 0)', duration: 0.6, ease: 'power3.out' }, 1.0)
          .to(n, { v: 100, duration: 1.5, ease: 'power1.inOut', onUpdate: () => { if (counter.current) counter.current.textContent = String(Math.round(n.v)).padStart(3, '0') } }, 0.1)
        if (!reduced) {
          // controlled strobe: three short flashes, 330 ms apart (< 3 Hz)
          ;[1.6, 1.93, 2.26].forEach((at) => {
            t.to(store, { flash: 1, duration: 0.04, ease: 'none' }, at).to(store, { flash: 0, duration: 0.14, ease: 'power2.in' }, at + 0.06)
          })
        }
        t.to(store, { lights: 1, duration: reduced ? 0.8 : 0.5, ease: 'power2.out' }, reduced ? 1.5 : 2.2)
          .to(q('.pre__ui > *'), { opacity: 0, duration: 0.4 }, reduced ? 1.6 : 2.25)
          .to(q('.pre__cover'), { opacity: 0, duration: 0.7, ease: 'power2.inOut' }, reduced ? 1.6 : 2.2)
          .add(handoff, reduced ? 1.9 : 2.5)
        t.timeScale(seen ? 1.8 : 1)
        if (process.env.NODE_ENV !== 'production') (window as unknown as { __cine: gsap.core.Timeline }).__cine = t
        if (!(process.env.NODE_ENV !== 'production' && location.hash === '#cine')) t.play()
        return t
      }

      let waited = 0
      const waitGL = () => {
        if (store.glReady || waited > 6000) {
          tl = build()
          return
        }
        waited += 100
        window.setTimeout(waitGL, 100)
      }
      waitGL()

      const skip = () => {
        tl?.progress(1, false)
        finish()
      }
      const key = (e: KeyboardEvent) => (e.key === 'Escape' || e.key === 'Enter') && skip()
      window.addEventListener('keydown', key)
      root.current?.querySelector('.pre__skip')?.addEventListener('click', skip)
      return () => window.removeEventListener('keydown', key)
    },
    { scope: root },
  )

  return (
    <div className="pre" ref={root} role="status" aria-label="Carregando">
      <div className="pre__cover" />
      <div className="pre__ui">
        <Emblem className="pre__logo" />
        <div className="pre__count">
          <span ref={counter}>000</span>
          <small>Xangri-lá · RS</small>
        </div>
        <button className="pre__skip" type="button" data-cursor="hover">
          Pular
        </button>
      </div>
    </div>
  )
}
