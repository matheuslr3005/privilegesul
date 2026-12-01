import type { Metadata } from 'next'
import { EventCardLink } from '../../components/Events'
import { getEvents } from '../../lib/content'
import { SEASON } from '../../content/agenda'

export const metadata: Metadata = {
  title: `Agenda ${SEASON}`,
  description: `Todas as noites da ${SEASON} na Privilège Sul, em Xangri-lá: de 26 de dezembro a 2 de janeiro.`,
}

export default async function AgendaPage() {
  const events = await getEvents()
  return (
    <section className="page">
      <div className="page__head">
        <p className="tag">
          <i /> Agenda oficial
        </p>
        <h1 className="display">
          {SEASON.split(' ').slice(0, 2).join(' ')} <span className="pink">{SEASON.split(' ').slice(2).join(' ')}</span>
        </h1>
        <p className="lead muted">Sete noites. Escolha a sua.</p>
      </div>
      <div className="agenda-all">
        {events.map((ev, i) => (
          <EventCardLink key={ev.slug} ev={ev} i={i} />
        ))}
      </div>
    </section>
  )
}
