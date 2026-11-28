import { useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { Emblem } from './Logo'
import { store } from '../lib/store'

type Props = { onEnter: (withSound: boolean) => void }

/** Loader → "enter with sound" gate (also gives us the user gesture for Web Audio). */
export function Preloader({ onEnter }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const counter = useRef<HTMLSpanElement>(null)
  const [ready, setReady] = useState(false)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const oval = q('.emblem-oval')[0] as unknown as SVGGeometryElement | undefined
      const p = q('.emblem-p')[0] as unknown as SVGGeometryElement | undefined
      const dash = (el?: SVGGeometryElement) => {
        if (!el) return 0
        const l = el.getTotalLength()
        gsap.set(el, { strokeDasharray: l, strokeDashoffset: l })
        return l
      }
      dash(oval)
      dash(p)
      const state = { v: 0 }
      const tl = gsap.timeline()
      tl.to(oval ?? {}, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut' }, 0)
        .to(p ?? {}, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.out' }, 0.7)
        .from(q('.pre__word span'), { yPercent: 120, stagger: 0.04, duration: 0.9, ease: 'expo.out' }, 0.4)
        .to(
          state,
          {
            v: 100,
            duration: 2.2,
            ease: 'power2.inOut',
            onUpdate: () => {
              if (counter.current) counter.current.textContent = String(Math.round(state.v)).padStart(3, '0')
            },
            onComplete: () => {
              const wait = () => (store.glReady ? setReady(true) : setTimeout(wait, 100))
              wait()
            },
          },
          0,
        )
    },
    { scope: root },
  )

  useGSAP(
    () => {
      if (!ready) return
      gsap.fromTo(
        '.pre__cta > *',
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.1, duration: 0.8, ease: 'expo.out' },
      )
      gsap.to('.pre__count', { opacity: 0, duration: 0.4 })
    },
    { dependencies: [ready], scope: root },
  )

  const enter = (withSound: boolean) => {
    const tl = gsap.timeline()
    tl.to('.pre__inner', { scale: 0.92, opacity: 0, duration: 0.6, ease: 'power3.in' })
      .to(root.current, { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, '-=0.2')
      .set(root.current, { display: 'none' })
    onEnter(withSound)
  }

  return (
    <div className="pre" ref={root} role="dialog" aria-label="Carregando">
      <div className="pre__inner">
        <Emblem className="pre__emblem" draw />
        <div className="pre__word" aria-label="Privilège">
          {'PRIVILÈGE'.split('').map((ch, i) => (
            <span key={i}>{ch}</span>
          ))}
        </div>
        <div className={`pre__cta ${ready ? 'is-on' : ''}`}>
          <button className="btn btn--solid" onClick={() => enter(true)} data-cursor="hover">
            <i className="eq" aria-hidden><b /><b /><b /><b /></i> Entrar com som
          </button>
          <button className="btn btn--ghost" onClick={() => enter(false)} data-cursor="hover">
            Entrar sem som
          </button>
        </div>
      </div>
      <div className="pre__count">
        <span ref={counter}>000</span>
        <small>Xangri-lá · RS</small>
      </div>
    </div>
  )
}
