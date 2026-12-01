import { Color } from 'three'

/**
 * Background tone per home section: hero, manifesto, agenda, casa, ingressos, aniversários, lista, local, rede, footer.
 * It never cuts: the room slowly changes from the lit dance floor to deeper blues and back to pink.
 */
const c = (h: string) => new Color(h)

export const TOP = [c('#05030f'), c('#05040f'), c('#06040f'), c('#04060f'), c('#0b0412'), c('#0b0412'), c('#050816'), c('#040812'), c('#050816'), c('#040612')]
export const BOT = [c('#3a0a3a'), c('#2a0a3a'), c('#1c0b3a'), c('#0e1838'), c('#4a0838'), c('#4a0838'), c('#10246a'), c('#0c1e4e'), c('#14183e'), c('#3a0b3c')]
export const ACC = [c('#e5017e'), c('#c0027a'), c('#e5017e'), c('#3a62e0'), c('#e5017e'), c('#e5017e'), c('#3a62e0'), c('#3a62e0'), c('#c0027a'), c('#c0027a')]
