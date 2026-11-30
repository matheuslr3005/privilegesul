import { Color } from 'three'

/** Per scroll section: hero, manifesto, agenda, casa, ingressos, lista, footer. */
const c = (h: string) => new Color(h)

export const TOP = [c('#050816'), c('#050816'), c('#09051a'), c('#050816'), c('#0e0614'), c('#050816'), c('#040612')]
export const BOT = [c('#1a3a8a'), c('#10246a'), c('#34104a'), c('#12296e'), c('#5a0a42'), c('#10246a'), c('#3a0b3c')]
export const ACC = [c('#3a62e0'), c('#3a62e0'), c('#c00a78'), c('#3a62e0'), c('#e8088a'), c('#3a62e0'), c('#c00a78')]
