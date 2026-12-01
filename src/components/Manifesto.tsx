'use client'

import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, SplitText)

export function Manifesto() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const text = root.current!.querySelector<HTMLElement>('.manifesto__text')!
      const split = SplitText.create(text, { type: 'words', wordsClass: 'w' })
      gsap.fromTo(
        split.words,
        { opacity: 0.35 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: 'none',
          scrollTrigger: { trigger: text, start: 'top 78%', end: 'bottom 50%', scrub: 0.8 },
        },
      )
      gsap.from('.manifesto .fade', {
        opacity: 0,
        y: 24,
        duration: 1.4,
        ease: 'expo.out',
        scrollTrigger: { trigger: root.current, start: 'top 60%' },
      })
      return () => split.revert()
    },
    { scope: root },
  )

  return (
    <section id="manifesto" className="manifesto" data-scene ref={root}>
      <p className="eyebrow fade">Onde as energias se encontram</p>
      <p className="manifesto__text">
        Na Estrada do Mar, em Xangri-lá, pessoas, música e estilo se <b>encontram</b>. Uma noite de cada vez, a <b>magia</b> acontece.
      </p>
    </section>
  )
}
