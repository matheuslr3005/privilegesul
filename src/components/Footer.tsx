import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { Magnetic } from './Magnetic'

gsap.registerPlugin(ScrollTrigger)

const MAPS = 'https://www.google.com/maps/search/?api=1&query=Privil%C3%A8ge+Xangri-l%C3%A1+RS'

export function Footer() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      gsap.from('.foot .fade', {
        y: 30,
        opacity: 0,
        stagger: 0.12,
        duration: 1.4,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.foot__grid', start: 'top 85%' },
      })
      gsap.from('.foot__word', {
        opacity: 0,
        y: 40,
        duration: 2,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.foot__word', start: 'top 95%' },
      })
    },
    { scope: root },
  )

  return (
    <footer id="local" className="foot" data-scene ref={root}>
      <p className="eyebrow fade">Localização</p>
      <div className="foot__grid">
        <div className="fade">
          <h2 className="foot__addr">
            Estrada do Mar,
            <br />
            <em>Xangri-lá</em> — RS
          </h2>
          <Magnetic className="btn btn--line" href={MAPS} target="_blank" rel="noreferrer" strength={0.2}>
            Abrir no mapa <i>↗</i>
          </Magnetic>
        </div>
        <div className="foot__social fade">
          <a href="https://www.instagram.com/privilegesul/" target="_blank" rel="noreferrer" data-cursor="hover">
            @privilegesul <i>↗</i>
          </a>
          <a href="https://www.instagram.com/privilegebrasil/" target="_blank" rel="noreferrer" data-cursor="hover">
            @privilegebrasil <i>↗</i>
          </a>
        </div>
      </div>

      <div className="foot__word" aria-label="Privilège">
        PRIVILÈGE
      </div>

      <div className="foot__legal">
        <span>© {new Date().getFullYear()} Privilège Xangri-lá</span>
        <span>Classificação 18 anos · Beba com moderação</span>
      </div>
    </footer>
  )
}
