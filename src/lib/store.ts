/**
 * Mutable, non-reactive store shared between the DOM layer (GSAP/Lenis)
 * and the WebGL layer (R3F useFrame). Reading it every frame is cheaper
 * than routing scroll through React state.
 */
export const store = {
  y: 0, // scroll position (px)
  vel: 0, // scroll velocity (smoothed)
  s: 0, // fractional section index (0 = hero, 1 = manifesto, ...)
  mx: 0, // pointer -1..1
  my: 0,
  smx: 0, // smoothed pointer
  smy: 0,
  intro: 0, // 0..1 hero intro progress
  // --- cinematic opening (driven by Preloader's GSAP timeline, read by the 3D scene)
  cine: false, // opening running
  revealed: false, // portal opened: hero video may show
  asm: 0, // 0..1 emblem assembles at the centre
  eng: 0, // 0..1 converging particle swarm
  k: 1, // emblem zoom during the fly-through
  kMax: 6, // zoom at which the emblem has left the screen
  mask: 99, // portal ellipse half-height (screen units, 99 = fully open)
  flash: 0, // light burst
  faceFade: 1, // emblem face opacity (fades so the portal shows the video)
  glReady: false,
  vw: 1,
  vh: 1,
  mobile: false,
  reduced: false,
  // --- sound (optional, off by default)
  soundOn: false,
  kick: 0, // 1 on every kick, decays
  audio: 0, // smoothed bass energy 0..1
  // --- route context for the shared WebGL stage
  page: 'home' as 'home' | 'event' | 'plain',
  accent: '#e5017e', // ambient colour of the current event page
  // --- thin light sweep over the agenda
  streak: 0,
  streakX: -0.3,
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
