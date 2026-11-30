import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { Emblem } from './Logo'
import { store } from '../lib/store'

type Props = { onDone: () => void }

/**
 * Opening: brand-pink screen, the oval pops in, the P draws itself, a counter runs,
 * then the whole pink field collapses into the logo (iris) revealing the site.
 */
export function Preloader({ onDone }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const counter = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const p = q('.emblem-p')[0] as unknown as SVGGeometryElement | undefined
      if (p) {
        const l = p.getTotalLength()
        gsap.set(p, { strokeDasharray: l, strokeDashoffset: l })
      }
      gsap.set(q('.pre__emblem'), { scale: 0, rotate: -12 })
      gsap.set(root.current, { clipPath: 'circle(150% at 50% 50%)' })

      const n = { v: 0 }
      const tl = gsap.timeline()
      tl.to(q('.pre__emblem'), { scale: 1, rotate: 0, duration: 1.4, ease: 'elastic.out(1, 0.55)' }, 0.15)
        .to(p ?? {}, { strokeDashoffset: 0, duration: 1.1, ease: 'power3.inOut' }, 0.7)
        .from(q('.pre__word span'), { yPercent: 120, stagger: 0.05, duration: 1, ease: 'expo.out' }, 1)
        .to(
          n,
          {
            v: 100,
            duration: 2.1,
            ease: 'power2.inOut',
            onUpdate: () => {
              if (counter.current) counter.current.textContent = String(Math.round(n.v)).padStart(3, '0')
            },
          },
          0.1,
        )
        .add(() => {
          const go = () => {
            if (!store.glReady) return void setTimeout(go, 100)
            gsap
              .timeline()
              .to(q('.pre__emblem'), { scale: 1.08, duration: 0.4, ease: 'power2.out' })
              .add(() => onDone(), '>-0.05')
              .to(root.current, { clipPath: 'circle(0% at 50% 50%)', duration: 1.35, ease: 'expo.inOut' }, '<')
              .set(root.current, { display: 'none' })
          }
          setTimeout(go, 250)
        })
    },
    { scope: root },
  )

  return (
    <div className="pre" ref={root} role="status" aria-label="Carregando">
      <div className="pre__inner">
        <Emblem className="pre__emblem" draw />
        <div className="pre__word" aria-hidden>
          {'PRIVILÈGE'.split('').map((c, i) => (
            <span key={i}>{c}</span>
          ))}
        </div>
      </div>
      <div className="pre__count">
        <span ref={counter}>000</span>
        <small>Xangri-lá · RS</small>
      </div>
    </div>
  )
}
