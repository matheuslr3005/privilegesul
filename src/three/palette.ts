import { Color } from 'three'

/**
 * One entry per scroll section: hero, manifesto, events, experience, tickets, location.
 * top/bottom = background gradient, acc = beams / glow / rings.
 */
const c = (h: string) => new Color(h)

export const TOP = [c('#060d22'), c('#050a1a'), c('#0a0406'), c('#07040f'), c('#10040a'), c('#050917')]
export const BOT = [c('#27468f'), c('#112659'), c('#6a0a18'), c('#2b0f5c'), c('#a80f1f'), c('#1a3984')]
export const ACC = [c('#3f6cff'), c('#3a63e8'), c('#ff2442'), c('#8a5bff'), c('#ff3050'), c('#3f6cff')]
