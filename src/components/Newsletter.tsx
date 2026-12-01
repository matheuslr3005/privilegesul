'use client'

import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { track } from '../lib/analytics'

gsap.registerPlugin(ScrollTrigger)

const phoneMask = (v: string) => {
  const d = v.replace(/\D/g, '').slice(0, 11)
  if (d.length <= 2) return d
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

/**
 * "Entre na lista". TODO (cliente/dev): o envio é simulado no front; ligar a um serviço de e-mail/CRM.
 */
export function Newsletter() {
  const root = useRef<HTMLElement>(null)
  const [f, setF] = useState({ nome: '', email: '', tel: '', ok: false })
  const [err, setErr] = useState<Record<string, string>>({})
  const [sent, setSent] = useState(false)

  useGSAP(
    () => {
      gsap.from('.lista .fade', { opacity: 0, y: 30, stagger: 0.1, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 60%' } })
    },
    { scope: root },
  )
  useGSAP(
    () => {
      if (!sent) return
      const tl = gsap.timeline()
      tl.fromTo('.lista__check circle', { strokeDashoffset: 176 }, { strokeDashoffset: 0, duration: 0.7, ease: 'power2.out' })
        .fromTo('.lista__check path', { strokeDashoffset: 44 }, { strokeDashoffset: 0, duration: 0.45, ease: 'power2.out' }, '-=0.15')
        .fromTo('.lista__okt', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }, '-=0.3')
    },
    { dependencies: [sent], scope: root },
  )

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const er: Record<string, string> = {}
    if (f.nome.trim().length < 2) er.nome = 'Informe seu nome.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) er.email = 'Informe um e-mail válido, como nome@email.com.'
    if (f.tel && f.tel.replace(/\D/g, '').length < 10) er.tel = 'Informe o DDD e o número, como (51) 99999-9999.'
    if (!f.ok) er.ok = 'Confirme que tem 18 anos ou mais.'
    setErr(er)
    if (Object.keys(er).length) return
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
        <p className="lista__p">Receba a agenda e as próximas noites da Privilège Sul em primeira mão.</p>
      </div>

      <form className="lista__form fade" onSubmit={submit} noValidate>
        {sent ? (
          <div className="lista__done" role="status">
            <svg className="lista__check" viewBox="0 0 64 64" aria-hidden>
              <circle cx="32" cy="32" r="28" fill="none" stroke="#e5017e" strokeWidth="3" strokeDasharray="176" strokeLinecap="round" />
              <path d="M19 33 l9 9 17-19" fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="44" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <p className="lista__okt">
              Você está na lista. <span className="pink">Nos vemos na pista.</span>
            </p>
          </div>
        ) : (
          <>
            <div className={`field ${err.nome ? 'err' : ''}`}>
              <label htmlFor="l-nome">Nome</label>
              <input id="l-nome" autoComplete="name" value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} />
              {err.nome && <span className="m">{err.nome}</span>}
            </div>
            <div className={`field ${err.email ? 'err' : ''}`}>
              <label htmlFor="l-email">E-mail</label>
              <input id="l-email" type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
              {err.email && <span className="m">{err.email}</span>}
            </div>
            <div className={`field ${err.tel ? 'err' : ''}`}>
              <label htmlFor="l-tel">WhatsApp (opcional)</label>
              <input id="l-tel" type="tel" inputMode="numeric" autoComplete="tel" placeholder="(51) 99999-9999" value={f.tel} onChange={(e) => setF({ ...f, tel: phoneMask(e.target.value) })} />
              {err.tel && <span className="m">{err.tel}</span>}
            </div>
            <label className={`check ${err.ok ? 'err' : ''}`}>
              <input type="checkbox" checked={f.ok} onChange={(e) => setF({ ...f, ok: e.target.checked })} />
              <i />
              <span>Tenho 18 anos ou mais e aceito receber comunicações da Privilège Sul.</span>
            </label>
            {err.ok && <span className="m m--solo">{err.ok}</span>}
            <button className="btn btn--solid" type="submit" data-cursor="hover">
              Entrar na lista <i>→</i>
            </button>
          </>
        )}
      </form>
    </section>
  )
}
