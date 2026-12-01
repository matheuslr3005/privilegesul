/**
 * Tour 3D da casa. O layout é CONCEITUAL (maquete ilustrativa): ainda não temos a planta real.
 * Textos baseados em matérias de 2023 e páginas de evento na Sympla. Validar com o cliente (PLACEHOLDERS.md).
 */
export type SectorId = 'pista' | 'vip' | 'sidestage' | 'camarote'

export type Sector = { id: SectorId; name: string; short: string }

export const SECTORS: Sector[] = [
  { id: 'pista', name: 'Pista', short: 'De frente para o palco principal, no meio da multidão.' },
  { id: 'vip', name: 'VIP', short: 'Vista privilegiada do palco.' },
  { id: 'sidestage', name: 'Sidestage', short: 'Entrada exclusiva e acesso à frente do palco.' },
  { id: 'camarote', name: 'Camarote', short: 'Bares e banheiros exclusivos.' },
]

export type Stop = {
  n: string
  title: string
  text: string
  /** câmera: posição e alvo no mundo da maquete */
  cam: [number, number, number]
  look: [number, number, number]
}

export const STOPS: Stop[] = [
  { n: '01', title: 'A entrada', text: 'Você chega pela Estrada do Mar, em Xangri-lá.\nA noite começa antes de a pista aparecer.', cam: [0, 4, 62], look: [0, 3, 38] },
  { n: '02', title: 'Pista e palco', text: 'O palco principal, com LED wall e lasers,\nde frente para a pista.', cam: [0, 7, 24], look: [0, 6, -30] },
  { n: '03', title: 'VIP e sidestage', text: 'VIP com vista privilegiada do palco.\nSidestage com entrada exclusiva e acesso à frente do palco.', cam: [34, 8, -2], look: [8, 4, -28] },
  { n: '04', title: 'Camarotes', text: 'Camarotes com bares e\nbanheiros exclusivos.', cam: [-16, 6, 14], look: [-36, 3, -8] },
  { n: '05', title: 'Praça e área externa', text: 'Bares, ilha gastronômica e uma área externa\ncom lago.', cam: [20, 7, 44], look: [42, 0, 22] },
  { n: '06', title: 'A casa inteira', text: 'Uma estrutura com o dobro do tamanho desde 2023,\npara cerca de 2.500 pessoas.', cam: [0, 98, 74], look: [0, 0, 4] },
]

export type Hotspot = {
  id: string
  label: string
  stop: number
  /** posição na maquete */
  pos: [number, number, number]
  text: string
  sector?: SectorId
}

export const HOTSPOTS: Hotspot[] = [
  { id: 'entrada', label: 'Entrada', stop: 0, pos: [0, 7, 40], text: 'Acesso pela Estrada do Mar (RS 389).' },
  { id: 'pista', label: 'Pista', stop: 1, pos: [0, 4, -4], text: 'A pista principal, de frente para o palco.', sector: 'pista' },
  { id: 'palco', label: 'Palco', stop: 1, pos: [0, 15, -34], text: 'Palco com LED wall e lasers.' },
  { id: 'vip', label: 'Área VIP', stop: 2, pos: [32, 7, -14], text: 'Vista privilegiada do palco.', sector: 'vip' },
  { id: 'sidestage', label: 'Sidestage', stop: 2, pos: [-27, 6, -28], text: 'Entrada exclusiva e acesso à frente do palco.', sector: 'sidestage' },
  { id: 'camarotes', label: 'Camarotes', stop: 3, pos: [-33, 7, -6], text: 'Bares e banheiros exclusivos.', sector: 'camarote' },
  { id: 'bares', label: 'Bares e praça', stop: 4, pos: [0, 6, 22], text: 'Bares e ilha gastronômica.' },
  { id: 'lago', label: 'Área externa', stop: 4, pos: [46, 4, 24], text: 'Área externa com lago.' },
]
