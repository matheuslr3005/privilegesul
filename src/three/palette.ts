import { Color } from 'three'

/**
 * Per home section: hero (golden hour), manifesto, agenda, casa, ingressos, aniversários, lista, footer.
 * The scroll is one night: warm sunset first, then pink, then the dark floor.
 */
const c = (h: string) => new Color(h)

export const TOP = [c('#1b0c2e'), c('#1a0b30'), c('#09051a'), c('#050816'), c('#0e0614'), c('#0e0614'), c('#050816'), c('#040612')]
export const BOT = [c('#ff6b4a'), c('#8a1458'), c('#34104a'), c('#12296e'), c('#5a0a42'), c('#4a0a3c'), c('#10246a'), c('#3a0b3c')]
export const ACC = [c('#ff8a4a'), c('#e5017e'), c('#c0027a'), c('#3a62e0'), c('#e5017e'), c('#e5017e'), c('#3a62e0'), c('#c0027a')]
