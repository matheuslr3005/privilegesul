import type { Metadata } from 'next'
import { BirthdayForm } from '../../components/BirthdayForm'

export const metadata: Metadata = {
  title: 'Aniversários em Xangri-lá',
  description: 'Faça seu aniversário na Privilège Sul, em Xangri-lá. Conte a data e o número de pessoas e continue a conversa no WhatsApp.',
  alternates: { canonical: '/aniversarios' },
}

export default function Page() {
  return (
    <section className="page">
      <div className="page__head">
        <p className="tag">
          <i /> Aniversários
        </p>
        <h1 className="display">
          Seu aniversário,
          <br />
          <span className="pink">nossa noite.</span>
        </h1>
        <p className="lead muted">Conta pra gente a data e quantas pessoas. A resposta vem no WhatsApp.</p>
      </div>
      <BirthdayForm />
    </section>
  )
}
