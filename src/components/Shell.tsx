'use client'

import dynamic from 'next/dynamic'
import { createContext, useContext, useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Preloader } from './Preloader'
import { Cursor } from './Cursor'
import { Nav } from './Nav'
import { SideNav } from './SideNav'
import { useSmoothScroll, lenis } from '../lib/useSmoothScroll'
import { measure, store } from '../lib/store'

// WebGL stage: client only, loaded after first paint
const Stage = dynamic(() => import('../three/Stage').then((m) => m.Stage), { ssr: false })

const StartedContext = createContext(false)
export const useStarted = () => useContext(StartedContext)

/**
 * Persistent shell: one WebGL stage, cursor, nav and smooth scroll shared by every route.
 * The cinematic opening plays only on the home page; event pages open instantly (they get Instagram traffic).
 */
export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isHome = pathname === '/'
  const [started, setStarted] = useState(!isHome)
  useSmoothScroll(started)

  // route context for the stage + re-measure sections on navigation
  useEffect(() => {
    store.page = isHome ? 'home' : pathname.startsWith('/agenda/') ? 'event' : 'plain'
    if (!isHome && !started) setStarted(true)
    lenis?.scrollTo(0, { immediate: true })
    window.scrollTo(0, 0)
    const id = window.setTimeout(() => {
      measure()
      ScrollTrigger.refresh()
    }, 120)
    return () => window.clearTimeout(id)
  }, [pathname, isHome, started])

  return (
    <StartedContext.Provider value={started}>
      <Stage />
      <Cursor />
      {isHome && <Preloader onDone={() => setStarted(true)} />}
      <Nav />
      {isHome && <SideNav />}
      <main>{children}</main>
    </StartedContext.Provider>
  )
}
