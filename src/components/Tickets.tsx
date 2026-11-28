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
      const split = SplitText.create('.tix__title .ln', { type: 'chars', mask: 'chars' })
      gsap.from(split.chars, {
        yPercent: 110,
        stagger: 0.025,
        duration: 1.2,
        ease: 'expo.out',
        scrollTrigger: { trigger: root.current, start: 'top 55%' },
      })
      gsap.from('.tix__row > *', {
        y: 60,
        opacity: 0,
        stagger: 0.15,
        duration: 1.1,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.tix__row', start: 'top 88%' },
      })
      gsap.to('.tix__ring', {
        rotate: 360,
        duration: 18,
        ease: 'none',
        repeat: -1,
      })
      return () => split.revert()
    },
    { scope: root },
  )

  return (
    <section id="ingressos" className="tix" data-scene ref={root}>
      <p className="eyebrow">( Ingressos )</p>
      <h2 className="tix__title">
        <span className="ln">GARANTA</span>
        <span className="ln ln--outline">O SEU</span>
      </h2>

      <div className="tix__row">
        <div className="tix__info">
          <p className="tix__k">Próxima noite</p>
          <p className="tix__name">PANDA</p>
          <p className="tix__when">Domingo · 27 de dezembro · 21h</p>
          <Countdown iso={NEXT_EVENT_ISO} big />
        </div>

        <Magnetic className="tix__btn" href="#ingressos" strength={0.4} data-cursor-label="Comprar">
          <svg className="tix__ring" viewBox="0 0 200 200" aria-hidden>
            <defs>
              <path id="circ" d="M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0" />
            </defs>
            <text>
              <textPath href="#circ">VENDAS ABERTAS · PRIVILÈGE · XANGRI-LÁ · </textPath>
            </text>
          </svg>
          <span className="tix__btn-in">
            Comprar
            <br />
            ingresso
          </span>
        </Magnetic>
      </div>
    </section>
  )
}
