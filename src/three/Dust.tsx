import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BufferAttribute, BufferGeometry, Color, Points } from 'three'
import { store } from '../lib/store'
import { colorAt } from '../lib/math'
import { ACC } from './palette'
import { makeGlowMaterial } from './glowPoints'

/** Floating light dust, parallaxes with scroll. */
export function Dust({ count = 1400 }: { count?: number }) {
  const ref = useRef<Points>(null!)
  const col = useMemo(() => new Color(), [])
  const mat = useMemo(() => makeGlowMaterial(26, 1, 0), [])
  const geo = useMemo(() => {
    const g = new BufferGeometry()
    const pos = new Float32Array(count * 3)
    const seed = new Float32Array(count)
    const colors = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 22
      pos[i * 3 + 1] = (Math.random() - 0.5) * 16
      pos[i * 3 + 2] = (Math.random() - 0.5) * 14 - 1
      seed[i] = Math.random()
      colors.set([1, 1, 1], i * 3)
    }
    g.setAttribute('position', new BufferAttribute(pos, 3))
    g.setAttribute('aSeed', new BufferAttribute(seed, 1))
    g.setAttribute('aColor', new BufferAttribute(colors, 3))
    return g
  }, [count])

  useFrame((state) => {
    mat.uniforms.uTime.value = state.clock.elapsedTime
    mat.uniforms.uPixel.value = state.gl.getPixelRatio()
    colorAt(store.s, ACC, col)
    mat.uniforms.uColor.value.copy(col).lerp(new Color('#ffffff'), 0.45)
    mat.uniforms.uOpacity.value = 0.55 + store.audio * 0.6 + store.kick * 0.25
    ref.current.position.y = store.s * 1.4
    ref.current.rotation.y = state.clock.elapsedTime * 0.012 + store.smx * 0.05
  })

  return <points ref={ref} geometry={geo} material={mat} frustumCulled={false} />
}
