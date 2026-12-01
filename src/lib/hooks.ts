import { useEffect, useState } from 'react'
import { EVENTS, FIRST_EVENT, nextEvent, type EventItem } from '../content/agenda'

/** Resolves the real "next night" after mount, so server and first client render match. */
export const useNextEvent = (): EventItem => {
  const [ev, setEv] = useState<EventItem>(FIRST_EVENT)
  useEffect(() => {
    setEv(nextEvent())
    const id = window.setInterval(() => setEv(nextEvent()), 60_000)
    return () => window.clearInterval(id)
  }, [])
  return ev
}

export const useMounted = () => {
  const [m, setM] = useState(false)
  useEffect(() => setM(true), [])
  return m
}

export { EVENTS }
