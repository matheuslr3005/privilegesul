'use client'

import { useRef, useState } from 'react'
import { track } from '../lib/analytics'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger)

/**
 * Sign-up block ("receba a agenda em primeira mão").
 * TODO (cliente/dev): hoje o envio é apenas simulado no front. Ligar a um serviço (e-mail marketing / CRM).
 */
export function Newsletter() {
  const root = useRef<HTMLElement>(null)
  const [sent, setSent] = useState(false)

  useGSAP(
    () => {
      gsap.from('.lista .fade', {
        opacity: 0,
        y: 30,
        stagger: 0.12,
        duration: 1.4,
        ease: 'expo.out',
        scrollTrigger: { trigger: root.current, start: 'top 60%' },
      })
    },
    { scope: root },
  )

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    track('sign_up', 'CompleteRegistration', { method: 'lista' })
    setSent(true)
  }

  return (
    <section id="lista" className="lista" data-scene ref={root}>
      <div className="lista__copy fade">
        <p className="eyebrow">Lista</p>
        <h2 className="display">
          Entre na <span className="pink">lista.</span>
        </h2>
        <p className="lista__p">Receba a agenda e as próximas noites do Privilège em primeira mão.</p>
      </div>

      <form className="lista__form fade" onSubmit={submit}>
        {sent ? (
          <p className="lista__ok">
            Valeu! <span className="pink">Nos vemos na pista.</span>
          </p>
        ) : (
          <>
            <label>
              <span>Nome</span>
              <input name="nome" type="text" autoComplete="name" required />
            </label>
            <label>
              <span>E-mail</span>
              <input name="email" type="email" autoComplete="email" required />
            </label>
            <label>
              <span>WhatsApp (opcional)</span>
              <input name="tel" type="tel" autoComplete="tel" />
            </label>
            <label className="check">
              <input type="checkbox" required />
              <i />
              <span>Tenho 18 anos ou mais e aceito receber comunicações do Privilège.</span>
            </label>
            <button className="btn btn--solid" type="submit" data-cursor="hover">
              Entrar na lista <i>→</i>
            </button>
          </>
        )}
      </form>
    </section>
  )
}
