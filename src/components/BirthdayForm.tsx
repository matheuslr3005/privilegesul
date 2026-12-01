'use client'

import { useState } from 'react'
import { waBirthday } from '../lib/whatsapp'
import { track } from '../lib/analytics'

const mask = (v: string) => {
  const d = v.replace(/\D/g, '').slice(0, 4)
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}

/** Short form that opens WhatsApp with the message already written. */
export function BirthdayForm() {
  const [f, setF] = useState({ nome: '', data: '', pessoas: '', tipo: 'Pista' })
  const [err, setErr] = useState<Record<string, string>>({})
  const [link, setLink] = useState('')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const er: Record<string, string> = {}
    if (f.nome.trim().length < 2) er.nome = 'Informe seu nome.'
    if (!/^\d{2}\/\d{2}$/.test(f.data)) er.data = 'Use o formato dia/mês, por exemplo 14/01.'
    if (!(Number(f.pessoas) > 0)) er.pessoas = 'Informe quantas pessoas, com um número maior que zero.'
    setErr(er)
    if (Object.keys(er).length) return
    const url = waBirthday(f)
    track('generate_lead', 'Lead', { lead_type: 'aniversario', tipo: f.tipo })
    setLink(url)
    window.open(url, '_blank', 'noopener')
  }

  if (link)
    return (
      <div className="bform bform--ok">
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
    <form className="bform" onSubmit={submit} noValidate>
      <div className={`field ${err.nome ? 'err' : ''}`}>
        <label htmlFor="b-nome">Nome</label>
        <input id="b-nome" autoComplete="name" value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} />
        {err.nome && <span className="m">{err.nome}</span>}
      </div>
      <div className={`field ${err.data ? 'err' : ''}`}>
        <label htmlFor="b-data">Data do aniversário</label>
        <input id="b-data" inputMode="numeric" placeholder="dd/mm" value={f.data} onChange={(e) => setF({ ...f, data: mask(e.target.value) })} />
        {err.data && <span className="m">{err.data}</span>}
      </div>
      <div className={`field ${err.pessoas ? 'err' : ''}`}>
        <label htmlFor="b-pessoas">Quantas pessoas</label>
        <input id="b-pessoas" inputMode="numeric" value={f.pessoas} onChange={(e) => setF({ ...f, pessoas: e.target.value.replace(/\D/g, '').slice(0, 3) })} />
        {err.pessoas && <span className="m">{err.pessoas}</span>}
      </div>
      <div className="field">
        <label htmlFor="b-tipo">Tipo de reserva</label>
        <select id="b-tipo" value={f.tipo} onChange={(e) => setF({ ...f, tipo: e.target.value })}>
          <option>Pista</option>
          <option>Camarote</option>
          <option>Ainda não sei</option>
        </select>
      </div>
      <button className="btn btn--solid" type="submit" data-cursor="hover">
        Continuar no WhatsApp <i>→</i>
      </button>
      <p className="small muted">Abrimos o WhatsApp com a mensagem pronta. Você só envia.</p>
    </form>
  )
}
