/**
 * Mutable, non-reactive store shared between the DOM layer (GSAP/Lenis)
 * and the WebGL layer (R3F useFrame). Reading it every frame is cheaper
 * than routing scroll through React state.
 */
export const store = {
  y: 0, // scroll position (px)
  vel: 0, // scroll velocity (px/frame-ish, smoothed)
  s: 0, // fractional section index (0 = hero, 1 = manifesto, ...)
  mx: 0, // pointer -1..1
  my: 0,
  smx: 0, // smoothed pointer
  smy: 0,
  audio: 0, // smoothed bass energy 0..1
  kick: 0, // 1 on every kick, decays
  drag: 0, // angular velocity injected by dragging the disco ball
  intro: 0, // 0..1 hero intro progress
  glReady: false,
  vw: 1,
  vh: 1,
  mobile: false,
  reduced: false,
  soundOn: false,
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
  // probe point sits at the viewport top at scrollY=0 and eases to mid-viewport,
  // so the hero reads as s≈0 on load and sections switch near the middle later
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
