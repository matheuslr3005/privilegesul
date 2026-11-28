import { useRef } from 'react'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import { useCountdown } from './Countdown'
import { NEXT_EVENT_ISO } from '../data/events'
import { store } from '../lib/store'

gsap.registerPlugin(SplitText)

export function Hero({ started }: { started: boolean }) {
  const root = useRef<HTMLElement>(null)
  const split = useRef<SplitText | null>(null)
  const c = useCountdown(NEXT_EVENT_ISO)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      gsap.set(q('.fade'), { opacity: 0, y: 14 })
      split.current = SplitText.create(q('.hero__title .ln'), { type: 'lines', mask: 'lines' })
      gsap.set(split.current.lines, { yPercent: 112 })
      return () => split.current?.revert()
    },
    { scope: root },
  )

  useGSAP(
    () => {
      if (!started) return
      const q = gsap.utils.selector(root)
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
      tl.to(store, { intro: 1, duration: 3, ease: 'power3.out' }, 0)
        .to(split.current?.lines ?? [], { yPercent: 0, duration: 1.8, stagger: 0.16 }, 0.2)
        .to(q('.fade'), { opacity: 1, y: 0, stagger: 0.12, duration: 1.4 }, 1)
      return () => {
        tl.kill()
      }
    },
    { dependencies: [started], scope: root },
  )

  return (
    <section id="top" className="hero" data-scene ref={root}>
      <p className="eyebrow fade hero__place">Xangri-lá · Rio Grande do Sul</p>

      <h1 className="hero__title">
        <span className="ln">Onde as</span>
        <span className="ln">
          <em>energias</em> se
        </span>
        <span className="ln">encontram.</span>
      </h1>

      <div className="hero__foot fade">
        <p className="hero__lead">E a magia acontece.</p>
        <a className="hero__next" href="#agenda" data-cursor="hover">
          <span className="eyebrow">Próxima noite</span>
          <span className="hero__next-t">
            Panda <i>·</i> 27 de dezembro
          </span>
          <span className="hero__next-c">
            {c.over ? 'Em cartaz' : `${c.d} dias ${c.h}h ${c.m}min`}
          </span>
        </a>
        <span className="hero__scroll eyebrow">
          Role <i />
        </span>
      </div>
    </section>
  )
}
