import { ImageResponse } from 'next/og'
import { getEvent, getSlugs } from '../../../lib/content'

export const alt = 'Privilège Sul'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export async function generateStaticParams() {
  return (await getSlugs()).map((slug) => ({ slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const ev = await getEvent(slug)
  const c1 = ev?.c1 ?? '#e5017e'
  const c2 = ev?.c2 ?? '#12020c'
  const on = ev?.on ?? '#fff'
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 64, background: `linear-gradient(155deg, ${c1}, ${c2})`, color: on, fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 28, letterSpacing: 6, textTransform: 'uppercase' }}>
          <span>{ev ? ev.weekday : ''}</span>
          <span>Privilège Sul · Xangri-lá</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 28 }}>
          <div style={{ fontSize: 330, lineHeight: 0.78, fontWeight: 900 }}>{ev?.day}</div>
          <div style={{ display: 'flex', flexDirection: 'column', fontSize: 84, fontWeight: 900, textTransform: 'uppercase', lineHeight: 0.9 }}>
            <span>{ev?.month}</span>
            <span style={{ fontSize: 40, letterSpacing: 4 }}>{ev?.time}</span>
          </div>
        </div>
        <div style={{ fontSize: 120, fontWeight: 900, textTransform: 'uppercase', lineHeight: 0.9 }}>{ev?.title}</div>
      </div>
    ),
    { ...size },
  )
}
