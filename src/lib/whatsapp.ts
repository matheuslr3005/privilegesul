import type { EventItem } from '../content/agenda'

/**
 * WhatsApp deep links with a pre-filled message.
 * Set NEXT_PUBLIC_WHATSAPP (digits only, with country code, e.g. 5551999999999).
 * TODO (cliente): confirmar o número. Sem número, o link abre o WhatsApp para escolher o contato.
 */
const NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP ?? '').replace(/\D/g, '')

export const waLink = (text: string) => `https://wa.me/${NUMBER}?text=${encodeURIComponent(text)}`

export const waEvent = (ev: EventItem, topic: 'ingresso' | 'camarote' = 'ingresso') =>
  waLink(
    topic === 'camarote'
      ? `Oi! Vi o ${ev.title} (${ev.weekday}, ${ev.day} ${ev.month}) no site da Privilège Sul e quero saber sobre camarote.`
      : `Oi! Vi o ${ev.title} (${ev.weekday}, ${ev.day} ${ev.month}) no site da Privilège Sul e quero ingresso.`,
  )

export type Birthday = { nome: string; data: string; pessoas: string; tipo: string }
export const waBirthday = (b: Birthday) =>
  waLink(`Oi! Quero fazer meu aniversário na Privilège Sul. Nome: ${b.nome}. Data: ${b.data}. Pessoas: ${b.pessoas}. Tipo: ${b.tipo}.`)

/** Real ticket URL (with UTM) when the platform link is known, otherwise falls back to WhatsApp. */
export const ticketHref = (ev: EventItem) => {
  if (ev.ticketUrl && ev.ticketUrl !== '#') {
    try {
      const u = new URL(ev.ticketUrl)
      u.searchParams.set('utm_source', 'privilegesul.com.br')
      u.searchParams.set('utm_medium', 'site')
      u.searchParams.set('utm_campaign', ev.slug)
      return { href: u.toString(), external: true }
    } catch {
      /* fallthrough */
    }
  }
  return { href: waEvent(ev), external: true }
}
