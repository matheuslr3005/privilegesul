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
      gsap.from('.foot__word span', {
        yPercent: 100,
        stagger: 0.05,
        duration: 1.4,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.foot__word', start: 'top 92%' },
      })
      gsap.from('.foot__grid > *', {
        y: 50,
        opacity: 0,
        stagger: 0.12,
        duration: 1,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.foot__grid', start: 'top 85%' },
      })
    },
    { scope: root },
  )

  return (
    <footer id="local" className="foot" data-scene ref={root}>
      <p className="eyebrow">( Como chegar )</p>
      <div className="foot__grid">
        <div>
          <h2 className="foot__addr">
            Estrada do Mar,
            <br />
            Xangri-lá — RS
          </h2>
          <Magnetic className="btn btn--solid" href={MAPS} target="_blank" rel="noreferrer" strength={0.3}>
            Abrir no mapa ↗
          </Magnetic>
        </div>
        <div className="foot__social">
          <a href="https://www.instagram.com/privilegesul/" target="_blank" rel="noreferrer" data-cursor="hover">
            @privilegesul <i>↗</i>
          </a>
          <a href="https://www.instagram.com/privilegebrasil/" target="_blank" rel="noreferrer" data-cursor="hover">
            @privilegebrasil <i>↗</i>
          </a>
        </div>
      </div>

      <div className="foot__word" aria-label="Privilège">
        {'PRIVILÈGE'.split('').map((c, i) => (
          <span key={i} data-cursor="hover">
            {c}
          </span>
        ))}
      </div>

      <div className="foot__legal">
        <span>© {new Date().getFullYear()} Privilège Xangri-lá</span>
        <span>Classificação 18 anos · Beba com moderação · Venda proibida para menores</span>
      </div>
    </footer>
  )
}
