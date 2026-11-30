import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CatmullRomCurve3, ExtrudeGeometry, Group, Shape, Vector3 } from 'three'
import { store } from '../lib/store'
import { easeOutBack, keys } from '../lib/math'
import { Energy } from './Energy'

/**
 * The Privilège oval + P as a slow, polished pearl object.
 * Its position follows the scroll: hero (right), agenda (away), experience (right), tickets (gone).
 */
export function Emblem() {
  const root = useRef<Group>(null!)
  const spin = useRef<Group>(null!)

  const shell = useMemo(() => {
    const shape = new Shape()
    shape.absellipse(0, 0, 1.55, 0.88, 0, Math.PI * 2, false, 0)
    const g = new ExtrudeGeometry(shape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.11,
      bevelSize: 0.1,
      bevelSegments: 14,
      curveSegments: 120,
    })
    g.center()
    return g
  }, [])

  const bowl = useMemo(
    () =>
      new CatmullRomCurve3([
        new Vector3(0, 0.56, 0),
        new Vector3(0.2, 0.58, 0),
        new Vector3(0.36, 0.44, 0),
        new Vector3(0.34, 0.22, 0),
        new Vector3(0.18, 0.08, 0),
        new Vector3(0, 0.07, 0),
      ]),
    [],
  )

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const s = store.s
    const g = root.current
    const intro = easeOutBack(Math.min(1, store.intro))

    // x / y / scale keyframes by section progress
    const m = store.mobile
    const x = m ? 0 : keys(s, [[0, 2.3], [0.9, 2.3], [1.6, 2.3], [2.8, 2.5], [3.9, 2.5]])
    const y = m
      ? keys(s, [[0, 1.9], [1, 3.4], [2.8, 2.5], [3.9, 2.5], [4.3, 4.2]])
      : keys(s, [[0, 0.1], [1, 1.2], [1.7, 3.4], [2.8, 0.0], [3.9, 0.0], [4.3, 3.4]])
    const sc = keys(s, [[0, 1], [1, 0.7], [1.7, 0.01], [2.6, 0.01], [3.0, 1.05], [3.9, 1.05], [4.25, 0.01]]) * (m ? 0.55 : 0.95)

    g.visible = sc > 0.02 && store.intro > 0.001
    if (!g.visible) return
    g.scale.setScalar(Math.max(0.0001, sc * intro))
    g.position.set(x + store.smx * 0.12, y + Math.sin(t * 0.6) * 0.06, 0)

    // always faces the viewer: only a gentle sway, never the back of the object
    spin.current.rotation.y = Math.sin(t * 0.32) * 0.3 + store.smx * 0.35 + Math.sin(s * 2.2) * 0.25 + (1 - intro) * 1.6
    spin.current.rotation.x = -store.smy * 0.2 + Math.cos(t * 0.28) * 0.05
    spin.current.rotation.z = Math.sin(t * 0.22) * 0.02
  })

  return (
    <group ref={root}>
      <Energy count={store.mobile ? 900 : 2200} />
      <group ref={spin}>
        <mesh geometry={shell}>
          <meshPhysicalMaterial
            color="#ffffff"
            emissive="#b9c6f0"
            emissiveIntensity={0.28}
            metalness={0.05}
            roughness={0.32}
            clearcoat={1}
            clearcoatRoughness={0.05}
            envMapIntensity={1.15}
          />
        </mesh>
        <group position={[-0.17, -0.06, 0.2]}>
          <mesh>
            <cylinderGeometry args={[0.055, 0.055, 1.34, 28]} />
            <meshStandardMaterial color="#e8088a" emissive="#e8088a" emissiveIntensity={0.25} metalness={0.1} roughness={0.35} />
          </mesh>
          <mesh>
            <tubeGeometry args={[bowl, 72, 0.055, 16, false]} />
            <meshStandardMaterial color="#e8088a" emissive="#e8088a" emissiveIntensity={0.25} metalness={0.1} roughness={0.35} />
          </mesh>
        </group>
      </group>
    </group>
  )
}
