'use client'

import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { BirthdayForm } from './BirthdayForm'

gsap.registerPlugin(ScrollTrigger)

/** Home block: birthday leads, inline. */
export function BirthdayTeaser() {
  const root = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      gsap.from('.aniv .fade', { y: 40, opacity: 0, stagger: 0.1, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 65%' } })
    },
    { scope: root },
  )
  return (
    <section id="aniversarios" className="aniv" data-scene ref={root}>
      <div className="aniv__copy">
        <p className="eyebrow fade">Aniversários</p>
        <h2 className="display fade">
          Seu aniversário,
          <br />
          <span className="pink">nossa noite.</span>
        </h2>
        <p className="aniv__p fade">Conta pra gente a data e quantas pessoas. A resposta vem no WhatsApp.</p>
      </div>
      <div className="fade">
        <BirthdayForm />
      </div>
    </section>
  )
}
