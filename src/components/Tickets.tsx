'use client'

import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import { Countdown } from './Countdown'
import { Magnetic } from './Magnetic'
import Link from 'next/link'
import { SEASON } from '../data/events'
import { useNextEvent } from '../lib/hooks'

gsap.registerPlugin(ScrollTrigger, SplitText)

export function Tickets() {
  const root = useRef<HTMLElement>(null)
  const NEXT = useNextEvent()

  useGSAP(
    () => {
      const split = SplitText.create('.tix__title .ln', { type: 'lines', mask: 'lines' })
      gsap.from(split.lines, {
        yPercent: 110,
        stagger: 0.14,
        duration: 1.6,
        ease: 'expo.out',
        scrollTrigger: { trigger: root.current, start: 'top 55%' },
      })
      gsap.from('.tix .fade', {
        y: 30,
        opacity: 0,
        stagger: 0.12,
        duration: 1.4,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.tix__row', start: 'top 88%' },
      })
      return () => split.revert()
    },
    { scope: root },
  )

  return (
    <section id="ingressos" className="tix" data-scene ref={root}>
      <p className="eyebrow">Ingressos</p>
      <h2 className="tix__title display">
        <span className="ln">Garanta</span>
        <span className="ln ln--pink">o seu</span>
      </h2>

      <div className="tix__row">
        <div className="tix__info fade">
          <p className="eyebrow">Começa em · {SEASON}</p>
          <p className="tix__name">{NEXT.title}</p>
          <p className="tix__when">
            {NEXT.weekday}, {NEXT.day} de {NEXT.monthLong} · {NEXT.time}
          </p>
          <Countdown iso={NEXT.iso} big />
        </div>

        <Magnetic className="btn btn--solid tix__btn fade" href={`/agenda/${NEXT.slug}`} as={Link} strength={0.25}>
          Garantir ingresso <i>→</i>
        </Magnetic>
      </div>
    </section>
  )
}
