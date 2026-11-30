import { useRef } from 'react'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import { useCountdown } from './Countdown'
import { Magnetic } from './Magnetic'
import { NEXT, NEXT_EVENT_ISO, SEASON } from '../data/events'
import { store } from '../lib/store'
import { lenis } from '../lib/useSmoothScroll'

gsap.registerPlugin(SplitText)

const goto = (e: React.MouseEvent, href: string) => {
  e.preventDefault()
  lenis?.scrollTo(href, { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) })
}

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
        .to(q('.hero__tag'), { opacity: 1, y: 0, duration: 1.4 }, 0.1)
        .to(split.current?.lines ?? [], { yPercent: 0, duration: 1.8, stagger: 0.16 }, 0.25)
        .to(q('.fade:not(.hero__tag)'), { opacity: 1, y: 0, stagger: 0.12, duration: 1.4 }, 1)
      return () => {
        tl.kill()
      }
    },
    { dependencies: [started], scope: root },
  )

  return (
    <section id="top" className="hero" data-scene ref={root}>
      <div className="hero__body">
        <p className="tag hero__tag fade">
          <i /> {SEASON} · 26 Dez — 02 Jan
        </p>

        <h1 className="hero__title">
          <span className="ln">Onde as</span>
          <span className="ln pink">Energias</span>
          <span className="ln">se encontram</span>
        </h1>

        <p className="hero__lead fade">E a magia acontece.</p>

        <div className="hero__cta fade">
          <Magnetic className="btn btn--solid" href="#ingressos" onClick={(e: React.MouseEvent) => goto(e, '#ingressos')} strength={0.2}>
            Garantir ingresso <i>→</i>
          </Magnetic>
          <Magnetic className="btn btn--line" href="#agenda" onClick={(e: React.MouseEvent) => goto(e, '#agenda')} strength={0.2}>
            Ver agenda
          </Magnetic>
        </div>
      </div>

      <div className="hero__foot fade">
        <a className="hero__next" href="#ingressos" onClick={(e) => goto(e, '#ingressos')} data-cursor="hover">
          <span className="eyebrow">Próxima noite</span>
          <span className="hero__next-t">
            {NEXT.title} <i>·</i> {NEXT.day} {NEXT.month} · {NEXT.time}
          </span>
          <span className="hero__next-c">{c.over ? 'Em cartaz' : `${c.d} dias ${c.h}h ${c.m}min`}</span>
        </a>
        <span className="hero__scroll">
          <span className="eyebrow">Role</span>
          <b aria-hidden>
            <i />
          </b>
        </span>
      </div>
    </section>
  )
}
