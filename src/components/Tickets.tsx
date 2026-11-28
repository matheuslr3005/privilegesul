import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import { Countdown } from './Countdown'
import { Magnetic } from './Magnetic'
import { NEXT_EVENT_ISO } from '../data/events'

gsap.registerPlugin(ScrollTrigger, SplitText)

export function Tickets() {
  const root = useRef<HTMLElement>(null)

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
      <h2 className="tix__title">
        <span className="ln">Reserve a</span>
        <span className="ln">
          <em>sua</em> noite.
        </span>
      </h2>

      <div className="tix__row">
        <div className="tix__info fade">
          <p className="eyebrow">Próxima noite</p>
          <p className="tix__name">Panda</p>
          <p className="tix__when">Domingo, 27 de dezembro · 21h</p>
          <Countdown iso={NEXT_EVENT_ISO} big />
        </div>

        <Magnetic className="btn btn--solid tix__btn fade" href="#ingressos" strength={0.25}>
          Garantir ingresso <i>→</i>
        </Magnetic>
      </div>
    </section>
  )
}
