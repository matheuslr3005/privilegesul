import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { Emblem } from './Logo'

gsap.registerPlugin(ScrollTrigger)

const MAPS = 'https://www.google.com/maps/search/?api=1&query=Privil%C3%A8ge+Xangri-l%C3%A1+RS'

export function Footer() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      gsap.from('.foot .fade', {
        y: 30,
        opacity: 0,
        stagger: 0.1,
        duration: 1.4,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.foot__cols', start: 'top 88%' },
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
      <Emblem className="foot__emblem fade" />

      <div className="foot__cols">
        <div className="fade">
          <p className="eyebrow">Ingressos</p>
          <a href="#ingressos" data-cursor="hover">Garantir ingresso</a>
          <a href="#agenda" data-cursor="hover">Agenda</a>
        </div>
        <div className="fade">
          <p className="eyebrow">Localização</p>
          <p>Estrada do Mar (RS 389)<br />Xangri-lá — RS</p>
          <a href={MAPS} target="_blank" rel="noreferrer" data-cursor="hover">Abrir no mapa ↗</a>
        </div>
        <div className="fade">
          <p className="eyebrow">Siga</p>
          <a href="https://www.instagram.com/privilegesul/" target="_blank" rel="noreferrer" data-cursor="hover">@privilegesul ↗</a>
          <a href="https://www.instagram.com/privilegebrasil/" target="_blank" rel="noreferrer" data-cursor="hover">@privilegebrasil ↗</a>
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
