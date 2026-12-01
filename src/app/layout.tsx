import type { Metadata, Viewport } from 'next'
import '@fontsource-variable/unbounded'
import '@fontsource-variable/manrope'
import '@fontsource/barlow-condensed/700.css'
import '@fontsource/barlow-condensed/800.css'
import '@fontsource/barlow-condensed/900.css'
import './globals.css'
import { Shell } from '../components/Shell'
import { Analytics } from '../components/Analytics'
import { SITE } from '../content/agenda'

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} — ${SITE.tagline}`, template: `%s | ${SITE.name}` },
  description: `${SITE.name}, Xangri-lá (RS): ${SITE.tagline2.toLowerCase()}. Agenda, ingressos e aniversários na Estrada do Mar.`,
  applicationName: SITE.name,
  keywords: ['festa Xangri-lá', 'balada litoral gaúcho', 'aniversário Xangri-lá', 'eventos verão litoral norte RS', 'Privilège Sul'],
  openGraph: { type: 'website', locale: 'pt_BR', siteName: SITE.name },
  twitter: { card: 'summary_large_image' },
  icons: { icon: '/favicon.svg' },
}

export const viewport: Viewport = { themeColor: '#05070f', viewportFit: 'cover' }

const ld = {
  '@context': 'https://schema.org',
  '@type': 'NightClub',
  name: SITE.name,
  url: SITE.url,
  sameAs: [SITE.instagram, SITE.instagramGroup],
  address: { '@type': 'PostalAddress', streetAddress: 'Estrada do Mar (RS 389)', addressLocality: 'Xangri-lá', addressRegion: 'RS', addressCountry: 'BR' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
        <Shell>{children}</Shell>
        <Analytics />
      </body>
    </html>
  )
}
