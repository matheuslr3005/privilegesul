/**
 * Agenda real da "Semana de Réveillon 2027", extraída do post oficial no Instagram (@privilegesul).
 * TODO (cliente): preencher `ticketUrl` reais e trocar as artes tipográficas por posters oficiais.
 */
export type EventItem = {
  id: string
  title: string
  weekday: string
  day: string
  month: string
  time: string
  iso: string
  lineup?: string
  note?: string
  c1: string
  c2: string
  on: string // text color on the card
  ticketUrl: string
}

export const SEASON = 'Semana de Réveillon 2027'
export const VENUE = 'Privilège Xangri-lá'

export const EVENTS: EventItem[] = [
  { id: 'livinho', title: 'Livinho', weekday: 'Sábado', day: '26', month: 'Dez', time: '23h', iso: '2026-12-26T23:00:00-03:00', c1: '#ff7a1f', c2: '#b53a07', on: '#fff', ticketUrl: '#ingressos' },
  { id: 'panda', title: 'Panda', weekday: 'Domingo', day: '27', month: 'Dez', time: '21h', iso: '2026-12-27T21:00:00-03:00', c1: '#2468e0', c2: '#0b2a6b', on: '#fff', ticketUrl: '#ingressos' },
  { id: 'artbat', title: 'Artbat', weekday: 'Segunda', day: '28', month: 'Dez', time: '22h', iso: '2026-12-28T22:00:00-03:00', note: 'Dois caras de Kiev. Um som que tomou o mundo.', c1: '#14935a', c2: '#073a26', on: '#fff', ticketUrl: '#ingressos' },
  { id: 'rayo', title: 'Rayo Festival', weekday: 'Terça', day: '29', month: 'Dez', time: '23h', iso: '2026-12-29T23:00:00-03:00', lineup: 'MC IG · Lelê JP · Traplaudo · PH', c1: '#16808c', c2: '#062f38', on: '#fff', ticketUrl: '#ingressos' },
  { id: 'reabertura', title: 'Reabertura Tropical', weekday: 'Quarta', day: '30', month: 'Dez', time: '23h', iso: '2026-12-30T23:00:00-03:00', lineup: 'Meno K', c1: '#9ed6f5', c2: '#4a93c4', on: '#06223a', ticketUrl: '#ingressos' },
  { id: 'reveillon', title: 'Réveillon 2027', weekday: 'Quinta', day: '31', month: 'Dez', time: '22h', iso: '2026-12-31T22:00:00-03:00', lineup: 'Dub Dogz', c1: '#e9d7a8', c2: '#b08d4a', on: '#2a1d05', ticketUrl: '#ingressos' },
  { id: 'orochi', title: 'Orochi', weekday: 'Sábado', day: '02', month: 'Jan', time: '22h', iso: '2027-01-02T22:00:00-03:00', lineup: 'Davi Dogdog · Zigão', c1: '#e8088a', c2: '#12020c', on: '#fff', ticketUrl: '#ingressos' },
]

/** First night that hasn't started yet (falls back to the first one). */
export const nextEvent = () => EVENTS.find((e) => new Date(e.iso).getTime() > Date.now()) ?? EVENTS[0]
export const NEXT = nextEvent()
export const NEXT_EVENT_ISO = NEXT.iso
