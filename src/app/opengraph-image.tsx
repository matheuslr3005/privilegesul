import { ImageResponse } from 'next/og'

export const alt = 'Privilège Sul — O melhor verão das nossas vidas'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 70, background: 'linear-gradient(155deg, #ff6b4a 0%, #e5017e 45%, #1b0c2e 100%)', color: '#fff', fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{ width: 96, height: 54, borderRadius: 54, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#e5017e', fontSize: 44, fontWeight: 900 }}>P</div>
          <span style={{ fontSize: 30, letterSpacing: 10, textTransform: 'uppercase' }}>Privilège Sul</span>
        </div>
        <div style={{ fontSize: 148, fontWeight: 900, textTransform: 'uppercase', lineHeight: 0.88 }}>O melhor verão das nossas vidas.</div>
        <div style={{ fontSize: 30, letterSpacing: 6, textTransform: 'uppercase' }}>Estrada do Mar · Xangri-lá · RS</div>
      </div>
    ),
    { ...size },
  )
}
