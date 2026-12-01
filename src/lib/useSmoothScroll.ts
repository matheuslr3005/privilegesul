'use client'

import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { computeS, measure, store } from './store'

gsap.registerPlugin(ScrollTrigger)

export let lenis: Lenis | null = null

/** Lenis smooth scroll wired to GSAP's ticker + the WebGL scroll store. */
export const useSmoothScroll = (enabled: boolean) => {
  useEffect(() => {
    store.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    measure()

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      store.mx = (e.clientX / window.innerWidth) * 2 - 1
      store.my = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })

    lenis = new Lenis({ lerp: 0.09, smoothWheel: !store.reduced, syncTouch: false })
    lenis.on('scroll', (l: Lenis) => {
      store.y = l.scroll
      store.vel = l.velocity
      ScrollTrigger.update()
    })
    const tick = (t: number) => {
      lenis?.raf(t * 1000)
      store.vel *= 0.92
      store.s = computeS()
    }
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    const onResize = () => {
      measure()
      ScrollTrigger.refresh()
    }
    window.addEventListener('resize', onResize)
    // layout settles after fonts + sticky wrappers get their heights
    const late = window.setTimeout(onResize, 800)
    document.fonts?.ready.then(onResize)

    lenis.stop()
    return () => {
      window.clearTimeout(late)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onMove)
      gsap.ticker.remove(tick)
      lenis?.destroy()
      lenis = null
    }
  }, [])

  useEffect(() => {
    if (!lenis) return
    if (enabled) {
      lenis.start()
      document.documentElement.classList.remove('is-locked')
      measure()
      ScrollTrigger.refresh()
    } else {
      lenis.stop()
      document.documentElement.classList.add('is-locked')
    }
  }, [enabled])
}
