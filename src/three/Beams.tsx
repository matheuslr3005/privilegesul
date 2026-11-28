import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, ConeGeometry, DoubleSide, Group, AdditiveBlending, ShaderMaterial } from 'three'
import { store } from '../lib/store'
import { colorAt, keys } from '../lib/math'
import { ACC } from './palette'

const vert = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vUv = uv;
    vN = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`
const frag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    float along = pow(clamp(vUv.y, 0., 1.), 1.35);          // bright at apex
    float edge = pow(abs(dot(vN, vV)), 1.6);                 // soft sides
    float a = along * edge * uOpacity;
    gl_FragColor = vec4(uColor * (1.0 + along), a);
  }
`

const COUNT = 7

export function Beams() {
  const root = useRef<Group>(null!)
  const col = useMemo(() => new Color(), [])
  const white = useMemo(() => new Color('#cfe0ff'), [])
  const geo = useMemo(() => {
    const g = new ConeGeometry(1.5, 14, 48, 1, true)
    g.translate(0, -7, 0) // apex at origin, pointing down
    return g
  }, [])
  const mats = useMemo(
    () =>
      Array.from(
        { length: COUNT },
        () =>
          new ShaderMaterial({
            vertexShader: vert,
            fragmentShader: frag,
            transparent: true,
            depthWrite: false,
            blending: AdditiveBlending,
            side: DoubleSide,
            uniforms: { uColor: { value: new Color() }, uOpacity: { value: 0.3 } },
          }),
      ),
    [],
  )

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const s = store.s
    colorAt(s, ACC, col)
    // beams stay on for the whole page, strongest on events / experience / tickets
    const base = keys(s, [[0, 0.5], [1, 0.32], [2, 0.65], [3, 0.7], [4, 0.75], [5, 0.38]])
    const energy = base * (1 + store.kick * 0.55 + store.audio * 0.6) * (store.intro > 0.01 ? 1 : 0)
    root.current.position.y = 6.2 + s * 0.15
    root.current.children.forEach((child, i) => {
      const k = i - (COUNT - 1) / 2
      const speed = 0.35 + (i % 3) * 0.12 + Math.abs(store.vel) * 0.0004
      child.rotation.z = k * 0.2 + Math.sin(t * speed + i * 1.7) * 0.42 + store.smx * 0.1
      child.rotation.x = Math.cos(t * speed * 0.8 + i) * 0.18 - 0.1
      child.position.x = k * 1.9
      const m = mats[i]
      m.uniforms.uColor.value.copy(i % 3 === 1 ? white : col)
      m.uniforms.uOpacity.value = energy * (i % 3 === 1 ? 0.45 : 0.7)
    })
  })

  return (
    <group ref={root} position={[0, 6.2, -3]}>
      {mats.map((m, i) => (
        <mesh key={i} geometry={geo} material={m} />
      ))}
    </group>
  )
}
