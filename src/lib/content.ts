import { EVENTS, type EventItem } from '../content/agenda'

/**
 * Content access layer. Today it reads `content/agenda.ts`.
 * To move to a CMS (Sanity), replace the bodies below with GROQ fetches; pages do not change.
 */
export const getEvents = async (): Promise<EventItem[]> => EVENTS
export const getEvent = async (slug: string): Promise<EventItem | undefined> => EVENTS.find((e) => e.slug === slug)
export const getSlugs = async (): Promise<string[]> => EVENTS.map((e) => e.slug)
