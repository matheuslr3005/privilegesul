import { useRef } from 'react'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import { Countdown } from './Countdown'
import { NEXT_EVENT_ISO } from '../data/events'
import { store } from '../lib/store'

gsap.registerPlugin(SplitText)

const WORDS = ['PRIVILÈGE', 'XANGRI-LÁ', 'ONDE A MAGIA ACONTECE', 'ESTRADA DO MAR']

export function Marquee() {
  const track = useRef<HTMLDivElement>(null)
  useGSAP(
    () => {
      const el = track.current!
      const loop = gsap.to(el, { xPercent: -50, duration: 28, ease: 'none', repeat: -1 })
      const tick = () => {
        // scroll velocity speeds the marquee up and skews it
        const v = gsap.utils.clamp(-2500, 2500, store.vel)
        gsap.to(loop, { timeScale: 1 + Math.abs(v) * 0.004, duration: 0.4, overwrite: true })
        gsap.to(el, { skewX: -v * 0.004, duration: 0.5, overwrite: 'auto' })
      }
      gsap.ticker.add(tick)
      return () => gsap.ticker.remove(tick)
    },
    { scope: track },
  )
  const row = [...WORDS, ...WORDS].map((w, i) => (
    <span key={i} className="marquee__item">
      {w}
      <i />
    </span>
  ))
  return (
    <div className="marquee" aria-hidden>
      <div className="marquee__track" ref={track}>
        {row}
        {row}
      </div>
    </div>
  )
}

export function Hero({ started }: { started: boolean }) {
  const root = useRef<HTMLElement>(null)
  const split = useRef<SplitText | null>(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      gsap.set([q('.hero__meta > *'), q('.hero__bottom > *')], { opacity: 0 })
      split.current = SplitText.create(q('.hero__title .ln'), { type: 'chars', mask: 'chars' })
      gsap.set(split.current.chars, { yPercent: 115 })
      return () => split.current?.revert()
    },
    { scope: root },
  )

  useGSAP(
    () => {
      if (!started) return
      const q = gsap.utils.selector(root)
      const chars = split.current?.chars ?? []
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
      tl.to(store, { intro: 1, duration: 2.4, ease: 'power3.out' }, 0)
        .to(chars, { yPercent: 0, duration: 1.3, stagger: { each: 0.018, from: 'start' } }, 0.25)
        .to(q('.hero__meta > *'), { opacity: 1, y: 0, stagger: 0.1, duration: 1 }, 0.9)
        .to(q('.hero__bottom > *'), { opacity: 1, y: 0, stagger: 0.12, duration: 1 }, 1.1)
      return () => {
        tl.kill()
      }
    },
    { dependencies: [started], scope: root },
  )

  return (
    <section id="top" className="hero" data-scene ref={root}>
      <div className="hero__meta">
        <span>Xangri-lá — RS</span>
        <span>Estrada do Mar</span>
        <span className="hero__meta-r">Classificação 18 anos</span>
      </div>

      <h1 className="hero__title">
        <span className="ln">ONDE AS</span>
        <span className="ln ln--accent">ENERGIAS</span>
        <span className="ln">SE ENCONTRAM</span>
      </h1>

      <div className="hero__bottom">
        <p className="hero__lead">
          Onde as energias se encontram <br />e a <em>magia</em> acontece.
        </p>
        <a className="hero__next" href="#ingressos" data-cursor="hover" data-cursor-label="Ver">
          <span className="hero__next-k">Próxima noite</span>
          <span className="hero__next-t">PANDA · 27 DEZ · 21H</span>
          <Countdown iso={NEXT_EVENT_ISO} />
        </a>
        <div className="hero__scroll" aria-hidden>
          <span>Scroll</span>
          <i />
        </div>
      </div>

      <Marquee />
    </section>
  )
}
