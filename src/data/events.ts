/**
 * Conteúdo extraído do Instagram oficial (@privilegesul).
 * TODO (cliente): trocar as artes tipográficas por posters/fotos oficiais e
 * preencher links de venda reais em `ticketUrl`.
 */
export type EventItem = {
  id: string
  title: string
  kicker: string
  blurb: string
  tag: string
  chips: string[]
  theme: 'blue' | 'green' | 'red'
  ticketUrl: string
}

export const NEXT_EVENT_ISO = '2026-12-27T21:00:00-03:00'

export const EVENTS: EventItem[] = [
  {
    id: 'panda',
    title: 'PANDA',
    kicker: 'Vendas abertas',
    blurb: 'Uma noite pra cantar de peito aberto na Estrada do Mar.',
    tag: 'Show',
    chips: ['Domingo', '27 DEZ', '21H'],
    theme: 'blue',
    ticketUrl: '#ingressos',
  },
  {
    id: 'artbat',
    title: 'ARTBAT',
    kicker: 'Dois caras de Kiev. Um som que tomou o mundo.',
    blurb: 'O duo ucraniano que transformou o techno melódico em fenômeno global.',
    tag: 'Eletrônico',
    chips: ['Em breve'],
    theme: 'green',
    ticketUrl: '#ingressos',
  },
  {
    id: 'blackpriv',
    title: 'BLACK FRIDAY',
    kicker: 'Vai ter #BLACKPRIVI',
    blurb: 'Ingressos com o preço mais baixo do ano. Não compre seu ingresso hoje — compre agora.',
    tag: 'Campanha',
    chips: ['Aberta'],
    theme: 'red',
    ticketUrl: '#ingressos',
  },
]
