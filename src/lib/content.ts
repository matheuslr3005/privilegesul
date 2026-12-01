import { EVENTS, type EventItem } from '../data/events'

/**
 * Content access layer. Today it reads `data/events.ts`.
 * To move to a CMS (Sanity), replace the bodies below with GROQ fetches; pages do not change.
 */
export const getEvents = async (): Promise<EventItem[]> => EVENTS
export const getEvent = async (slug: string): Promise<EventItem | undefined> => EVENTS.find((e) => e.slug === slug)
export const getSlugs = async (): Promise<string[]> => EVENTS.map((e) => e.slug)
