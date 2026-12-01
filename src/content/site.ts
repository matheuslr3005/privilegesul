/**
 * Dados do site que dependem do cliente. Tudo que está marcado "A CONFIRMAR" está listado em PLACEHOLDERS.md.
 */
export const SITE = {
  name: 'Privilège Sul',
  place: 'Xangri-lá, RS',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://privilegesul.com.br',
  tagline: 'O melhor verão das nossas vidas',
  tagline2: 'Onde as energias se encontram e a magia acontece',
  address: 'Estrada do Mar (RS 389), Xangri-lá, RS',
  // A CONFIRMAR: a Sympla lista "RS-389, 6500 – Balneário Maristela"; uma matéria de 2023 cita "nº 6.300, km 25".
  // Coordenadas abaixo são APROXIMADAS (Estrada do Mar, Xangri-lá), trocar quando o cliente confirmar.
  coords: { lat: -29.7715, lng: -50.0575 },
  instagram: 'https://www.instagram.com/privilegesul/',
  instagramGroup: 'https://www.instagram.com/privilegebrasil/',
  maps: 'https://www.google.com/maps/search/?api=1&query=-29.7715,-50.0575',
  group: 'Grupo Privilège Brasil',
  /** A CONFIRMAR com o cliente: número do WhatsApp fica em NEXT_PUBLIC_WHATSAPP */
  capacity: 2500,
  foundedNetwork: 1999,
}

export const SEASON = 'Semana de Réveillon 2027'
export const VENUE = 'Privilège Sul'

/** "com Heineken" aparece no post oficial do Instagram, mas precisa ser validado com o cliente antes de apresentar. */
export const SPONSOR = 'Heineken'
