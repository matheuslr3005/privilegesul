import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CatmullRomCurve3, Color, ExtrudeGeometry, Group, MeshBasicMaterial, Shape, Vector3 } from 'three'
import { store } from '../lib/store'
import { colorAt, easeOutBack, keys } from '../lib/math'
import { ACC } from './palette'

/** The Privilège oval + P, rebuilt in 3D. */
export function Emblem() {
  const root = useRef<Group>(null!)
  const spin = useRef<Group>(null!)
  const ringA = useRef<Group>(null!)
  const ringB = useRef<Group>(null!)
  const glowMat = useRef<MeshBasicMaterial>(null!)
  const glowMat2 = useRef<MeshBasicMaterial>(null!)
  const col = useMemo(() => new Color(), [])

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

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    const s = store.s
    const g = root.current
    const intro = easeOutBack(Math.min(1, store.intro))
    const vis = keys(s, [[0, 1], [0.8, 1], [1.45, 0]])
    g.visible = vis > 0.01 && store.intro > 0.001
    if (!g.visible) return

    const pulse = 1 + store.kick * 0.045 + store.audio * 0.05
    const sc = (store.mobile ? 0.5 : 0.78) * intro * (1 - s * 0.45) * pulse
    g.scale.setScalar(Math.max(0.0001, sc))
    g.position.set(
      store.mobile ? 0 : 0.2,
      (store.mobile ? 1.9 : 1.3) + s * 3.2 + Math.sin(t * 0.8) * 0.09,
      -s * 4,
    )
    spin.current.rotation.y = store.smx * 0.55 + Math.sin(t * 0.45) * 0.18 + s * 2.4 + (1 - intro) * 3
    spin.current.rotation.x = -store.smy * 0.28 + Math.cos(t * 0.35) * 0.05
    spin.current.rotation.z = Math.sin(t * 0.3) * 0.03 - s * 0.5

    ringA.current.rotation.z = t * 0.25
    ringA.current.rotation.x = 1.25 + Math.sin(t * 0.3) * 0.08
    ringB.current.rotation.z = -t * 0.18
    ringB.current.rotation.x = 1.0
    ringB.current.rotation.y = 0.5

    colorAt(s, ACC, col)
    const boost = 2.2 + store.kick * 2.5
    glowMat.current.color.copy(col).multiplyScalar(boost)
    glowMat2.current.color.copy(col).multiplyScalar(boost * 0.6)
    void dt
  })

  return (
    <group ref={root}>
      <group ref={spin}>
        {/* oval body */}
        <mesh geometry={shell}>
          <meshPhysicalMaterial
            color="#f3f6ff"
            metalness={0.1}
            roughness={0.34}
            clearcoat={1}
            clearcoatRoughness={0.08}
            envMapIntensity={0.7}
          />
        </mesh>
        {/* the P */}
        <group position={[-0.17, -0.06, 0.2]}>
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 1.34, 24]} />
            <meshStandardMaterial color="#050a1c" metalness={0.2} roughness={0.35} />
          </mesh>
          <mesh>
            <tubeGeometry args={[bowl, 64, 0.055, 14, false]} />
            <meshStandardMaterial color="#050a1c" metalness={0.2} roughness={0.35} />
          </mesh>
        </group>
      </group>

      {/* orbiting energy rings */}
      <group ref={ringA}>
        <mesh>
          <torusGeometry args={[2.35, 0.012, 12, 220]} />
          <meshBasicMaterial ref={glowMat} toneMapped={false} />
        </mesh>
      </group>
      <group ref={ringB}>
        <mesh>
          <torusGeometry args={[2.9, 0.007, 12, 220]} />
          <meshBasicMaterial ref={glowMat2} toneMapped={false} transparent opacity={0.8} />
        </mesh>
      </group>
    </group>
  )
}
