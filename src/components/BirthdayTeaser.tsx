'use client'

import { useRef } from 'react'
import Link from 'next/link'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { Magnetic } from './Magnetic'

gsap.registerPlugin(ScrollTrigger)

/** Home block that sends birthday leads to the dedicated page. */
export function BirthdayTeaser() {
  const root = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      gsap.from('.aniv .fade', {
        y: 40,
        opacity: 0,
        stagger: 0.12,
        duration: 1.4,
        ease: 'expo.out',
        scrollTrigger: { trigger: root.current, start: 'top 65%' },
      })
    },
    { scope: root },
  )
  return (
    <section id="aniversarios" className="aniv" data-scene ref={root}>
      <p className="eyebrow fade">Aniversários</p>
      <h2 className="display fade">
        Seu aniversário,
        <br />
        <span className="pink">nossa noite.</span>
      </h2>
      <p className="aniv__p fade">Conta pra gente a data e quantas pessoas. A resposta vem no WhatsApp.</p>
      <div className="fade">
        <Magnetic className="btn btn--solid" href="/aniversarios" as={Link} strength={0.25}>
          Planejar meu aniversário <i>→</i>
        </Magnetic>
      </div>
    </section>
  )
}
