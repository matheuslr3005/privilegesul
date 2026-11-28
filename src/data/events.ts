/**
 * Conteúdo extraído do Instagram oficial (@privilegesul).
 * TODO (cliente): confirmar datas, preencher `ticketUrl` reais e trocar as artes por posters oficiais.
 */
export type EventItem = {
  id: string
  title: string
  kicker: string
  date: string
  tag: string
  theme: 'navy' | 'forest' | 'wine'
  ticketUrl: string
}

export const NEXT_EVENT_ISO = '2026-12-27T21:00:00-03:00'

export const EVENTS: EventItem[] = [
  {
    id: 'panda',
    title: 'Panda',
    kicker: 'Vendas abertas',
    date: 'Domingo, 27 de dezembro · 21h',
    tag: 'Show',
    theme: 'navy',
    ticketUrl: '#ingressos',
  },
  {
    id: 'artbat',
    title: 'Artbat',
    kicker: 'Dois caras de Kiev. Um som que tomou o mundo.',
    date: 'Data em breve',
    tag: 'Eletrônico',
    theme: 'forest',
    ticketUrl: '#ingressos',
  },
  {
    id: 'blackpriv',
    title: 'Black Friday',
    kicker: '#BLACKPRIVI',
    date: 'Campanha aberta',
    tag: 'Ingressos',
    theme: 'wine',
    ticketUrl: '#ingressos',
  },
]
