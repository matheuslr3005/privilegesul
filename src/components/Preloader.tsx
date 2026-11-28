import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { Emblem } from './Logo'
import { store } from '../lib/store'

type Props = { onDone: () => void }

/** Quiet intro: the oval draws itself, the wordmark fades in, the curtain lifts. No buttons. */
export function Preloader({ onDone }: Props) {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const oval = q('.emblem-oval')[0] as unknown as SVGGeometryElement | undefined
      const p = q('.emblem-p')[0] as unknown as SVGGeometryElement | undefined
      const dash = (el?: SVGGeometryElement) => {
        if (!el) return
        const l = el.getTotalLength()
        gsap.set(el, { strokeDasharray: l, strokeDashoffset: l })
      }
      dash(oval)
      dash(p)

      const tl = gsap.timeline()
      tl.to(oval ?? {}, { strokeDashoffset: 0, duration: 1.7, ease: 'power2.inOut' }, 0)
        .to(p ?? {}, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.out' }, 0.7)
        .from(q('.pre__word'), { opacity: 0, y: 12, duration: 1.2, ease: 'power2.out' }, 1.2)
        .add(() => {
          const go = () => {
            if (!store.glReady) return void setTimeout(go, 100)
            gsap
              .timeline()
              .to(q('.pre__inner'), { opacity: 0, y: -10, duration: 0.7, ease: 'power2.in' })
              .add(() => onDone(), '-=0.2')
              .to(root.current, { yPercent: -100, duration: 1.3, ease: 'expo.inOut' }, '-=0.1')
              .set(root.current, { display: 'none' })
          }
          setTimeout(go, 500)
        })
    },
    { scope: root },
  )

  return (
    <div className="pre" ref={root} role="status" aria-label="Carregando">
      <div className="pre__inner">
        <Emblem className="pre__emblem" draw />
        <span className="pre__word">PRIVILÈGE</span>
      </div>
    </div>
  )
}
