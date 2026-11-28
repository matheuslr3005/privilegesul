import { Color } from 'three'

/**
 * One entry per scroll section: hero, manifesto, agenda, experience, tickets, footer.
 * Deliberately restrained: deep navy world, the brand blue as a soft glow, a hint of
 * wine only around the agenda/tickets. No saturated colour shifts.
 */
const c = (h: string) => new Color(h)

export const TOP = [c('#050a1c'), c('#050a1a'), c('#060812'), c('#050a1a'), c('#0a0710'), c('#04070f')]
export const BOT = [c('#16306b'), c('#0e1f4d'), c('#14183a'), c('#102456'), c('#1f0d18'), c('#0d1b44')]
export const ACC = [c('#3a62d8'), c('#2f4fb0'), c('#4a5fb8'), c('#3a62d8'), c('#5a2236'), c('#2f4fb0')]
