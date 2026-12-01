'use client'

import { useRef } from 'react'
import Link from 'next/link'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { Emblem } from './Logo'
import { SITE } from '../content/agenda'

gsap.registerPlugin(ScrollTrigger)

export function Footer() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      gsap.from('.foot .fade', { y: 30, opacity: 0, stagger: 0.08, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.foot__cols', start: 'top 88%' } })
      // PRIVILÈGE assembles letter by letter, each arriving from its own direction
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (!reduced) {
        gsap.from('.foot__word span', {
          yPercent: () => gsap.utils.random(-140, 140),
          xPercent: () => gsap.utils.random(-120, 120),
          rotate: () => gsap.utils.random(-50, 50),
          opacity: 0,
          scale: 0.4,
          duration: 1.1,
          stagger: 0.06,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.foot__word', start: 'top 92%' },
        })
      }
      gsap.from('.foot__tag', { opacity: 0, y: 30, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.foot__tag', start: 'top 95%' } })
    },
    { scope: root },
  )

  return (
    <footer id="rodape" className="foot" data-scene ref={root}>
      <Emblem className="foot__emblem fade" />

      <div className="foot__cols">
        <div className="fade">
          <p className="eyebrow">Ingressos</p>
          <Link href="/agenda" data-cursor="hover">Agenda completa</Link>
          <Link href="/aniversarios" data-cursor="hover">Aniversários</Link>
        </div>
        <div className="fade">
          <p className="eyebrow">Localização</p>
          <p>
            Estrada do Mar (RS 389)
            <br />
            Xangri-lá — RS
          </p>
          <a href={SITE.maps} target="_blank" rel="noreferrer" data-cursor="hover">Abrir no mapa ↗</a>
        </div>
        <div className="fade">
          <p className="eyebrow">Siga</p>
          <a href={SITE.instagram} target="_blank" rel="noreferrer" data-cursor="hover">@privilegesul ↗</a>
          <a href={SITE.instagramGroup} target="_blank" rel="noreferrer" data-cursor="hover">@privilegebrasil ↗</a>
        </div>
      </div>

      <div className="foot__word" role="img" aria-label="Privilège">
        {'PRIVILÈGE'.split('').map((c, i) => (
          <span key={i} aria-hidden>
            {c}
          </span>
        ))}
      </div>
      <p className="foot__tag">Te vejo na pista.</p>

      <div className="foot__legal">
        <span suppressHydrationWarning>
          © {new Date().getFullYear()} {SITE.name} · {SITE.group}
        </span>
        <span>Classificação 18 anos · Beba com moderação</span>
      </div>
    </footer>
  )
}
