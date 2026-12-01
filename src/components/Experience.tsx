'use client'

import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger)

// TODO (cliente): textos provisórios, revisar com a equipe do Privilège.
const ITEMS = [
  {
    n: '01',
    t: 'O lugar',
    p: 'À beira da Estrada do Mar, em Xangri-lá, um endereço desenhado para receber com sofisticação e conforto.',
  },
  {
    n: '02',
    t: 'As noites',
    p: 'Do show nacional ao headliner internacional, cada noite é pensada com curadoria e cuidado em cada detalhe.',
  },
  {
    n: '03',
    t: 'As pessoas',
    p: 'Onde as energias se encontram: uma comunidade que valoriza bons encontros e boas companhias.',
  },
]

export function Experience() {
  const root = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => setActive(Math.min(ITEMS.length - 1, Math.floor(self.progress * ITEMS.length))),
      })
      gsap.from('.xp__intro', {
        opacity: 0,
        y: 24,
        duration: 1.4,
        ease: 'expo.out',
        scrollTrigger: { trigger: root.current, start: 'top 55%' },
      })
    },
    { scope: root },
  )

  return (
    <section id="casa" className="xp" data-scene ref={root}>
      <div className="xp__stick">
        <div className="xp__left">
          <p className="eyebrow xp__intro">A casa</p>
          <div className="xp__list">
            {ITEMS.map((it, i) => (
              <article key={it.n} className={`xp__item ${i === active ? 'is-active' : ''} ${i < active ? 'is-past' : ''}`}>
                <span className="xp__n">{it.n}</span>
                <h2 className="xp__t display">{it.t}</h2>
                <p className="xp__p">{it.p}</p>
              </article>
            ))}
          </div>
          <div className="xp__dots" aria-hidden>
            {ITEMS.map((_, i) => (
              <i key={i} className={i === active ? 'is-active' : ''} />
            ))}
          </div>
        </div>
        <p className="xp__credit">
          Pôr do sol em Xangri-lá · Foto:{' '}
          <a href="https://commons.wikimedia.org/wiki/File:Praia_de_xangri_la_-_17.jpg" target="_blank" rel="noreferrer">
            Misael Betlinski / Wikimedia Commons, CC BY-SA 4.0
          </a>
        </p>
      </div>
    </section>
  )
}
