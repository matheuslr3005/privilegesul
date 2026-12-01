/**
 * Mutable, non-reactive store shared between the DOM layer (GSAP/Lenis) and the WebGL layer (R3F useFrame).
 * Reading it every frame is cheaper than routing scroll through React state.
 */
export const store = {
  y: 0, // scroll position (px)
  vel: 0, // scroll velocity (smoothed)
  s: 0, // fractional section index (0 = hero, 1 = manifesto, ...)
  mx: 0, // pointer / gyroscope -1..1
  my: 0,
  smx: 0, // smoothed
  smy: 0,
  glReady: false,
  vw: 1,
  vh: 1,
  mobile: false,
  reduced: false,
  lowPower: false,
  // --- stage lights
  lights: 1, // 0 = dark room, 1 = show on (the Preloader ramps this up)
  flash: 0, // controlled strobe, driven by the Preloader (max ~3 flashes/s)
  // --- sound (optional, off by default)
  soundOn: false,
  kick: 0,
  audio: 0,
  // --- route context for the shared stage
  page: 'home' as 'home' | 'event' | 'plain',
  accent: '#e5017e', // ambient colour: current event page / active agenda card
  accentMix: 0, // 0..1 how much of it tints the room
  // --- the 3D tour of the house owns the GPU while it is on screen
  pauseMain: false,
  // --- cross-component intents
  casaStop: -1,
}

type Sec = { top: number; h: number }
let secs: Sec[] = []

export const measure = () => {
  store.vw = window.innerWidth
  store.vh = window.innerHeight
  store.mobile = window.innerWidth < 820
  secs = [...document.querySelectorAll<HTMLElement>('[data-scene]')].map((el) => {
    const r = el.getBoundingClientRect()
    return { top: r.top + window.scrollY, h: r.height }
  })
}

export const computeS = () => {
  if (!secs.length) return 0
  // probe point sits at the viewport top at scrollY=0 and eases to mid-viewport
  const k = Math.min(1, store.y / store.vh)
  const yc = store.y + store.vh * 0.5 * k * k * (3 - 2 * k)
  let s = 0
  for (let i = 0; i < secs.length; i++) {
    const { top, h } = secs[i]
    if (yc >= top) s = i + Math.min(1, (yc - top) / Math.max(1, h))
    else break
  }
  return s
}
