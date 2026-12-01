import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { EventPage } from '../../../components/EventPage'
import { getEvent, getEvents, getSlugs } from '../../../lib/content'
import { SITE, SEASON, VENUE } from '../../../content/agenda'

export const dynamicParams = false

export async function generateStaticParams() {
  return (await getSlugs()).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const ev = await getEvent(slug)
  if (!ev) return {}
  const when = `${ev.weekday}, ${ev.day} de ${ev.monthLong} às ${ev.time}`
  const title = `${ev.title} · ${ev.day} ${ev.month}`
  const description = `${ev.title} na ${VENUE}, em Xangri-lá. ${when}.${ev.lineup ? ` Com ${ev.lineup}.` : ''} ${SEASON}.`
  return {
    title,
    description,
    alternates: { canonical: `/agenda/${ev.slug}` },
    openGraph: { title: `${ev.title} · ${SITE.name}`, description, url: `/agenda/${ev.slug}`, type: 'website' },
  }
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const ev = await getEvent(slug)
  if (!ev) notFound()
  const others = (await getEvents()).filter((e) => e.slug !== ev.slug)
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: `${ev.title} — ${SEASON}`,
    startDate: ev.iso,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'NightClub',
      name: SITE.name,
      address: { '@type': 'PostalAddress', streetAddress: 'Estrada do Mar (RS 389)', addressLocality: 'Xangri-lá', addressRegion: 'RS', addressCountry: 'BR' },
    },
    url: `${SITE.url}/agenda/${ev.slug}`,
    organizer: { '@type': 'Organization', name: SITE.group },
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <EventPage ev={ev} others={others} />
    </>
  )
}
