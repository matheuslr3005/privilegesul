import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  InstancedMesh,
  Matrix4,
  Object3D,
  Points,
  Quaternion,
  Vector3,
} from 'three'
import { store } from '../lib/store'
import { clamp, damp, keys } from '../lib/math'
import { makeGlowMaterial } from './glowPoints'

const R = 1.3

/** Mirror-tile disco ball: instanced metal tiles + flying light spots. */
export function DiscoBall() {
  const root = useRef<Group>(null!)
  const ball = useRef<Group>(null!)
  const tiles = useRef<InstancedMesh>(null!)
  const spots = useRef<Points>(null!)
  const spin = useRef({ v: 0.25 })
  const tileCount = store.mobile ? 700 : 1250
  const tileGeo = useMemo(() => new BoxGeometry(1, 1, 0.28), [])
  const spotMat = useMemo(() => makeGlowMaterial(70, 0, 1), [])
  const spotGeo = useMemo(() => {
    const n = 90
    const g = new BufferGeometry()
    const pos = new Float32Array(n * 3)
    const seed = new Float32Array(n)
    const colors = new Float32Array(n * 3)
    const palette = [new Color('#ffffff'), new Color('#5b86ff'), new Color('#ff3a55'), new Color('#b79bff')]
    for (let i = 0; i < n; i++) {
      // random direction on a big sphere around the ball
      const u = Math.random() * 2 - 1
      const a = Math.random() * Math.PI * 2
      const r = Math.sqrt(1 - u * u)
      const rad = 7 + Math.random() * 3
      pos.set([Math.cos(a) * r * rad, u * rad * 0.7, Math.sin(a) * r * rad], i * 3)
      seed[i] = Math.random()
      const c = palette[i % palette.length]
      colors.set([c.r, c.g, c.b], i * 3)
    }
    g.setAttribute('position', new BufferAttribute(pos, 3))
    g.setAttribute('aSeed', new BufferAttribute(seed, 1))
    g.setAttribute('aColor', new BufferAttribute(colors, 3))
    return g
  }, [])

  useLayoutEffect(() => {
    const m = tiles.current
    const o = new Object3D()
    const q = new Quaternion()
    const z = new Vector3(0, 0, 1)
    const n = new Vector3()
    const c = new Color()
    const golden = Math.PI * (3 - Math.sqrt(5))
    for (let i = 0; i < tileCount; i++) {
      const y = 1 - (i / (tileCount - 1)) * 2
      const r = Math.sqrt(1 - y * y)
      const th = i * golden
      n.set(Math.cos(th) * r, y, Math.sin(th) * r)
      o.position.copy(n).multiplyScalar(R)
      q.setFromUnitVectors(z, n)
      o.quaternion.copy(q)
      // tiny random tilt = sparkle
      o.rotateX((Math.random() - 0.5) * 0.12)
      o.rotateY((Math.random() - 0.5) * 0.12)
      const size = R * Math.sqrt((4 * Math.PI) / tileCount) * 0.8
      o.scale.set(size, size, size)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix as Matrix4)
      const v = 0.75 + Math.random() * 0.25
      m.setColorAt(i, c.setRGB(v, v, v))
    }
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }, [tileCount])

  useFrame((state, dt) => {
    const s = store.s
    const t = state.clock.elapsedTime
    const vis = keys(s, [[2.3, 0], [2.75, 1], [4.0, 1], [4.55, 0]])
    root.current.visible = vis > 0.01
    if (!root.current.visible) return

    const x = store.mobile ? 0 : 2.65
    const rest = store.mobile ? -2.05 : 0.15
    const y = keys(s, [[2.3, -6.2], [3.0, rest], [3.95, rest], [4.6, 6.5]])
    const sc = (store.mobile ? 0.62 : 1.15) * (1 + store.kick * 0.03)
    root.current.position.set(x + store.smx * 0.1, y + Math.sin(t * 0.6) * 0.06, 0)
    root.current.scale.setScalar(sc)

    // scroll + drag + beat all nudge the rotation speed
    const target = 0.28 + Math.abs(store.vel) * 0.0012 + store.audio * 0.5
    spin.current.v = damp(spin.current.v, target + store.drag, 3, dt)
    store.drag = damp(store.drag, 0, 2.4, dt)
    ball.current.rotation.y += spin.current.v * dt
    ball.current.rotation.x = Math.sin(t * 0.25) * 0.06 + store.smy * 0.12

    spots.current.rotation.y += spin.current.v * dt * 0.9
    spots.current.rotation.z = Math.sin(t * 0.2) * 0.2
    spotMat.uniforms.uTime.value = t
    spotMat.uniforms.uPixel.value = state.gl.getPixelRatio()
    spotMat.uniforms.uOpacity.value = clamp(vis) * (0.75 + store.kick * 0.5)
  })

  return (
    <group ref={root} visible={false}>
      {/* cable */}
      <mesh position={[0, R + 8, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 16, 6]} />
        <meshBasicMaterial color="#aab4d6" />
      </mesh>
      <group ref={ball}>
        <mesh>
          <sphereGeometry args={[R * 0.97, 48, 48]} />
          <meshStandardMaterial color="#05060c" metalness={0.9} roughness={0.4} />
        </mesh>
        <instancedMesh ref={tiles} args={[tileGeo, undefined, tileCount]}>
          <meshStandardMaterial color="#ffffff" metalness={1} roughness={0.06} envMapIntensity={2.4} />
        </instancedMesh>
      </group>
      {/* light spots thrown around the room */}
      <points ref={spots} geometry={spotGeo} material={spotMat} frustumCulled={false} />
    </group>
  )
}
