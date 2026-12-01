'use client'

import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { store } from '../lib/store'

type Props = { onDone: () => void }

/**
 * Cinematic opening, played inside the WebGL scene (this component only drives it + shows the UI):
 *  1. black; blue and pink energy streams spiral in from the edges
 *  2. the emblem assembles at the centre: bezel spins in, the pearl face appears, the P draws itself
 *  3. ignition (light burst)
 *  4. fly-through: the oval becomes a portal that opens on the party video, then the hero reveals
 * Click / key = skip. Returning visitors get a faster cut.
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

      // geometry of the portal: the mask edge must follow the emblem face edge as it zooms
      const mobile = window.innerWidth < 820
      const S0 = mobile ? 0.62 : 1.15
      const MB = (0.77 * S0) / 5.854 // face half-height in screen units at k = 1
      const kEnd = 0.9 / MB // zoom where the oval covers the whole screen

      html.classList.add('is-cine')
      Object.assign(store, { cine: true, revealed: false, asm: 0, eng: 0, k: 1, kMax: kEnd, mask: 0, flash: 0, faceFade: 1 })
      gsap.set(q('.pre__word span'), { yPercent: 125 })
      gsap.set(q('.pre__ui > *'), { opacity: 0 })

      let doneOnce = false
      const handoff = () => {
        if (doneOnce) return
        doneOnce = true
        onDone()
      }
      const finish = () => {
        Object.assign(store, { cine: false, revealed: true, k: 1, mask: 99, flash: 0, faceFade: 1, eng: 0, asm: 1 })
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
        const tl = gsap.timeline({ onComplete: finish, paused: true })
        tl.to(q('.pre__cover'), { opacity: 0, duration: 0.5, ease: 'power1.out' }, 0)
          .to(q('.pre__ui > *'), { opacity: 1, duration: 0.8, stagger: 0.1 }, 0.3)
          .to(store, { eng: 1, duration: 1.5, ease: 'power2.out' }, 0.1)
          .to(store, { asm: 1, duration: 2.1, ease: 'power3.out' }, 0.9)
          .to(
            n,
            {
              v: 100,
              duration: 3.2,
              ease: 'power1.inOut',
              onUpdate: () => {
                if (counter.current) counter.current.textContent = String(Math.round(n.v)).padStart(3, '0')
              },
            },
            0.1,
          )
          .to(q('.pre__word span'), { yPercent: 0, stagger: 0.05, duration: 1.1, ease: 'expo.out' }, 1.7)
          // ignition
          .to(store, { flash: 1, duration: 0.12, ease: 'power2.out' }, 2.95)
          .to(store, { flash: 0, duration: 0.7, ease: 'power2.in' }, 3.07)
          // fly-through
          .to(q('.pre__ui > *'), { opacity: 0, duration: 0.45, stagger: 0.03 }, 3.2)
          .add(() => {
            store.revealed = true
          }, 3.3)
          .to(store, { faceFade: 0, duration: 0.35, ease: 'power2.out' }, 3.3)
          .to(store, { eng: 0, duration: 0.8, ease: 'power1.in' }, 3.3)
          .to(
            store,
            {
              k: kEnd * 1.7,
              duration: 1.75,
              ease: 'power3.in',
              onUpdate: () => {
                store.mask = MB * store.k
              },
            },
            3.3,
          )
          .to(store, { flash: 0.85, duration: 0.2, ease: 'power2.out' }, 4.6)
          .to(store, { flash: 0, duration: 0.7, ease: 'power2.in' }, 4.8)
          .add(handoff, 4.55)
        if (process.env.NODE_ENV !== 'production') (window as unknown as { __cine: gsap.core.Timeline }).__cine = tl
        tl.timeScale(seen ? 1.8 : 1)
        // dev only: open with #cine to scrub the opening manually (window.__cine.time(t))
        if (!(process.env.NODE_ENV !== 'production' && location.hash === '#cine')) tl.play()
        return tl
      }

      let tl: gsap.core.Timeline | null = null
      let waited = 0
      const waitGL = () => {
        // wait for the WebGL scene (shaders, textures) so the show starts smoothly
        if (store.glReady || waited > 7000) {
          if (reduced) {
            gsap.to(q('.pre__cover'), { opacity: 0, duration: 0.6, onComplete: finish })
            return
          }
          tl = build()
          return
        }
        waited += 100
        window.setTimeout(waitGL, 100)
      }
      waitGL()

      const skip = () => {
        if (doneOnce && !tl) return
        tl?.progress(1, false)
        finish()
      }
      const key = (e: KeyboardEvent) => (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') && skip()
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
        <div className="pre__word" aria-label="Privilège">
          {'PRIVILÈGE'.split('').map((c, i) => (
            <span key={i}>{c}</span>
          ))}
        </div>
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
