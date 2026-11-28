import { Color } from 'three'

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const damp = (a: number, b: number, lambda: number, dt: number) =>
  lerp(a, b, 1 - Math.exp(-lambda * dt))
export const smooth = (t: number) => t * t * (3 - 2 * t)
export const easeOutBack = (t: number) => {
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
}

/** Piece-wise smooth interpolation between [x, value] keyframes. */
export const keys = (x: number, pts: [number, number][]) => {
  if (x <= pts[0][0]) return pts[0][1]
  for (let i = 1; i < pts.length; i++) {
    if (x <= pts[i][0]) {
      const [x0, v0] = pts[i - 1]
      const [x1, v1] = pts[i]
      return lerp(v0, v1, smooth((x - x0) / (x1 - x0)))
    }
  }
  return pts[pts.length - 1][1]
}

const tmp = new Color()
/** Smoothly interpolate a list of colors indexed by section number. */
export const colorAt = (s: number, list: Color[], out: Color) => {
  const i = clamp(Math.floor(s), 0, list.length - 1)
  const j = Math.min(i + 1, list.length - 1)
  // hold the color for the first half of a section, blend in the second half
  const t = smooth(clamp((s - i - 0.35) / 0.65))
  return out.copy(list[i]).lerp(tmp.copy(list[j]), t)
}
