'use client'

import { useRef } from 'react'
import Link from 'next/link'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import { useCountdown } from './Countdown'
import { Magnetic } from './Magnetic'
import { useStarted } from './Shell'
import { SEASON, SITE } from '../data/events'
import { useNextEvent } from '../lib/hooks'
import { store } from '../lib/store'
import { lenis } from '../lib/useSmoothScroll'

gsap.registerPlugin(SplitText)

export function Hero() {
  const started = useStarted()
  const root = useRef<HTMLElement>(null)
  const split = useRef<SplitText | null>(null)
  const next = useNextEvent()
  const c = useCountdown(next.iso)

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
          <span className="ln">O melhor</span>
          <span className="ln">
            <span className="pink">verão</span> das
          </span>
          <span className="ln">nossas vidas.</span>
        </h1>

        <p className="hero__lead fade">{SITE.tagline2}.</p>

        <div className="hero__cta fade">
          <Magnetic className="btn btn--solid" href={`/agenda/${next.slug}`} as={Link} strength={0.2}>
            Garantir ingresso <i>→</i>
          </Magnetic>
          <Magnetic
            className="btn btn--line"
            href="/#agenda"
            onClick={(e: React.MouseEvent) => {
              e.preventDefault()
              lenis?.scrollTo('#agenda', { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) })
            }}
            strength={0.2}
          >
            Ver agenda
          </Magnetic>
        </div>
      </div>

      <div className="hero__foot fade">
        <Link className="hero__next" href={`/agenda/${next.slug}`} data-cursor="hover">
          <span className="eyebrow">Próxima noite</span>
          <span className="hero__next-t">
            {next.title} <i>·</i> {next.day} {next.month} · {next.time}
          </span>
          <span className="hero__next-c">{!c.ready ? ' ' : c.over ? 'Em cartaz' : `${c.d} dias ${c.h}h ${c.m}min`}</span>
        </Link>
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
