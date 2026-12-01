/**
 * Agenda real da "Semana de Réveillon 2027", extraída do post oficial no Instagram (@privilegesul).
 * TODO (cliente): preencher `ticketUrl` reais (hoje "#": o botão cai no WhatsApp) e trocar as artes por posters oficiais.
 * Esta é a camada de conteúdo: `lib/content.ts` lê daqui e pode passar a ler do CMS (Sanity) sem mexer nas páginas.
 */
export type EventItem = {
  id: string
  slug: string
  title: string
  weekday: string
  day: string
  month: string
  monthLong: string
  time: string
  iso: string
  lineup?: string
  note?: string
  c1: string
  c2: string
  on: string // text colour on the poster
  ticketUrl: string // real ticket-platform URL, or '#' while unknown
}

export const SITE = {
  name: 'Privilège Sul',
  place: 'Xangri-lá, RS',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://privilegesul.com.br',
  tagline: 'O melhor verão das nossas vidas',
  tagline2: 'Onde as energias se encontram e a magia acontece',
  address: 'Estrada do Mar (RS 389), Xangri-lá, RS',
  instagram: 'https://www.instagram.com/privilegesul/',
  instagramGroup: 'https://www.instagram.com/privilegebrasil/',
  maps: 'https://www.google.com/maps/search/?api=1&query=Privil%C3%A8ge+Xangri-l%C3%A1+RS',
  group: 'Grupo Privilège Brasil',
}

export const SEASON = 'Semana de Réveillon 2027'
export const VENUE = 'Privilège Sul'

const e = (x: Omit<EventItem, 'slug' | 'id'> & { id: string }): EventItem => ({ ...x, slug: x.id })

export const EVENTS: EventItem[] = [
  e({ id: 'livinho', title: 'Livinho', weekday: 'Sábado', day: '26', month: 'Dez', monthLong: 'dezembro', time: '23h', iso: '2026-12-26T23:00:00-03:00', c1: '#ff7a1f', c2: '#b53a07', on: '#fff', ticketUrl: '#' }),
  e({ id: 'panda', title: 'Panda', weekday: 'Domingo', day: '27', month: 'Dez', monthLong: 'dezembro', time: '21h', iso: '2026-12-27T21:00:00-03:00', c1: '#2468e0', c2: '#0b2a6b', on: '#fff', ticketUrl: '#' }),
  e({ id: 'artbat', title: 'Artbat', weekday: 'Segunda', day: '28', month: 'Dez', monthLong: 'dezembro', time: '22h', iso: '2026-12-28T22:00:00-03:00', note: 'Dois caras de Kiev. Um som que tomou o mundo.', c1: '#14935a', c2: '#073a26', on: '#fff', ticketUrl: '#' }),
  e({ id: 'rayo-festival', title: 'Rayo Festival', weekday: 'Terça', day: '29', month: 'Dez', monthLong: 'dezembro', time: '23h', iso: '2026-12-29T23:00:00-03:00', lineup: 'MC IG · Lelê JP · Traplaudo · PH', c1: '#16808c', c2: '#062f38', on: '#fff', ticketUrl: '#' }),
  e({ id: 'reabertura-tropical', title: 'Reabertura Tropical', weekday: 'Quarta', day: '30', month: 'Dez', monthLong: 'dezembro', time: '23h', iso: '2026-12-30T23:00:00-03:00', lineup: 'Meno K', c1: '#9ed6f5', c2: '#4a93c4', on: '#06223a', ticketUrl: '#' }),
  e({ id: 'reveillon-2027', title: 'Réveillon 2027', weekday: 'Quinta', day: '31', month: 'Dez', monthLong: 'dezembro', time: '22h', iso: '2026-12-31T22:00:00-03:00', lineup: 'Dub Dogz', c1: '#e9d7a8', c2: '#b08d4a', on: '#2a1d05', ticketUrl: '#' }),
  e({ id: 'orochi', title: 'Orochi', weekday: 'Sábado', day: '02', month: 'Jan', monthLong: 'janeiro', time: '22h', iso: '2027-01-02T22:00:00-03:00', lineup: 'Davi Dogdog · Zigão', c1: '#e5017e', c2: '#12020c', on: '#fff', ticketUrl: '#' }),
]

/** Deterministic first event (safe for SSR); the real "next night" is resolved on the client. */
export const FIRST_EVENT = EVENTS[0]
export const nextEvent = (now = Date.now()) => EVENTS.find((x) => new Date(x.iso).getTime() > now) ?? EVENTS[EVENTS.length - 1]
