'use client'

import { useRef, useState } from 'react'
import { waBirthday } from '../lib/whatsapp'
import { track } from '../lib/analytics'
import { confetti } from './Confetti'

const mask = (v: string) => {
  const d = v.replace(/\D/g, '').slice(0, 4)
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}

/**
 * Two steps: 1) data + quantas pessoas, 2) nome (+ tipo). The last button opens WhatsApp with the message written.
 * Confetti on hover and on send. NÚMERO DO WHATSAPP: A CONFIRMAR (NEXT_PUBLIC_WHATSAPP).
 */
export function BirthdayForm() {
  const [step, setStep] = useState(1)
  const [f, setF] = useState({ nome: '', data: '', pessoas: '', tipo: 'Pista' })
  const [err, setErr] = useState<Record<string, string>>({})
  const [link, setLink] = useState('')
  const btn = useRef<HTMLButtonElement>(null)

  const burst = (n: number, spread = 1) => {
    const r = btn.current?.getBoundingClientRect()
    if (r) confetti(r.left + r.width / 2, r.top + r.height / 2, n, spread)
  }

  const next = (e: React.FormEvent) => {
    e.preventDefault()
    const er: Record<string, string> = {}
    const m = /^(\d{2})\/(\d{2})$/.exec(f.data)
    if (!m || +m[1] < 1 || +m[1] > 31 || +m[2] < 1 || +m[2] > 12) er.data = 'Use dia/mês, por exemplo 14/01.'
    if (!(Number(f.pessoas) > 0)) er.pessoas = 'Informe quantas pessoas, com um número maior que zero.'
    setErr(er)
    if (!Object.keys(er).length) {
      setStep(2)
      burst(18, 0.7)
    }
  }

  const send = (e: React.FormEvent) => {
    e.preventDefault()
    if (f.nome.trim().length < 2) return setErr({ nome: 'Informe seu nome.' })
    setErr({})
    const url = waBirthday(f)
    track('generate_lead', 'Lead', { lead_type: 'aniversario', tipo: f.tipo })
    burst(140)
    setLink(url)
    window.open(url, '_blank', 'noopener')
  }

  if (link)
    return (
      <div className="bform bform--ok" role="status">
        <p className="bform__ok">
          Pronto. <span className="pink">A conversa já está escrita.</span>
        </p>
        <p className="muted">Se o WhatsApp não abriu, use o botão abaixo.</p>
        <a className="btn btn--solid" href={link} target="_blank" rel="noreferrer" onClick={() => track('contact', 'Contact', { origin: 'aniversario' })}>
          Abrir WhatsApp <i>→</i>
        </a>
      </div>
    )

  return (
    <form className="bform" onSubmit={step === 1 ? next : send} noValidate>
      <ol className="bform__steps" aria-label="Etapas">
        <li className={step === 1 ? 'is-on' : 'is-done'}>1 · Quando e quantos</li>
        <li className={step === 2 ? 'is-on' : ''}>2 · Quem é a aniversariante</li>
      </ol>

      {step === 1 ? (
        <>
          <div className={`field ${err.data ? 'err' : ''}`}>
            <label htmlFor="b-data">Data do aniversário</label>
            <input id="b-data" inputMode="numeric" placeholder="dd/mm" autoComplete="off" value={f.data} onChange={(e) => setF({ ...f, data: mask(e.target.value) })} aria-describedby={err.data ? 'b-data-e' : undefined} />
            {err.data && <span className="m" id="b-data-e">{err.data}</span>}
          </div>
          <div className={`field ${err.pessoas ? 'err' : ''}`}>
            <label htmlFor="b-pessoas">Quantas pessoas</label>
            <input id="b-pessoas" placeholder="ex.: 12" inputMode="numeric" autoComplete="off" value={f.pessoas} onChange={(e) => setF({ ...f, pessoas: e.target.value.replace(/\D/g, '').slice(0, 3) })} aria-describedby={err.pessoas ? 'b-pes-e' : undefined} />
            {err.pessoas && <span className="m" id="b-pes-e">{err.pessoas}</span>}
          </div>
          <button ref={btn} className="btn btn--solid" type="submit" data-cursor="hover" onPointerEnter={() => burst(14, 0.6)}>
            Continuar <i>→</i>
          </button>
        </>
      ) : (
        <>
          <div className={`field ${err.nome ? 'err' : ''}`}>
            <label htmlFor="b-nome">Nome</label>
            <input id="b-nome" autoComplete="name" autoFocus value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} aria-describedby={err.nome ? 'b-nome-e' : undefined} />
            {err.nome && <span className="m" id="b-nome-e">{err.nome}</span>}
          </div>
          <div className="field">
            <label htmlFor="b-tipo">Tipo de reserva</label>
            <select id="b-tipo" value={f.tipo} onChange={(e) => setF({ ...f, tipo: e.target.value })}>
              <option>Pista</option>
              <option>Camarote</option>
              <option>Ainda não sei</option>
            </select>
          </div>
          <div className="bform__row">
            <button className="btn btn--line" type="button" onClick={() => setStep(1)} data-cursor="hover">
              Voltar
            </button>
            <button ref={btn} className="btn btn--solid" type="submit" data-cursor="hover" onPointerEnter={() => burst(22, 0.8)}>
              Continuar no WhatsApp <i>→</i>
            </button>
          </div>
          <p className="small muted">Abrimos o WhatsApp com a mensagem pronta. Você só envia.</p>
        </>
      )}
    </form>
  )
}
