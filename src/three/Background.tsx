import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, ShaderMaterial, Vector2 } from 'three'
import { store } from '../lib/store'
import { colorAt, keys } from '../lib/math'
import { ACC, BOT, TOP } from './palette'

const vert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`
// Deep navy gradient + very slow silk-like drift + a soft halo behind the emblem.
const frag = /* glsl */ `
  uniform vec3 uTop, uBot, uAcc;
  uniform float uTime, uAspect;
  uniform vec2 uGlow;
  varying vec2 vUv;

  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    f = f*f*(3.-2.*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
  }

  void main() {
    vec3 col = mix(uBot, uTop, smoothstep(0.0, 1.0, vUv.y));
    vec2 q = vec2(vUv.x * uAspect, vUv.y);
    // silk: two slow, stretched noise layers
    float a = noise(q * vec2(1.2, 2.6) + vec2(uTime * .012, uTime * .02));
    float b = noise(q * vec2(2.4, 1.4) - vec2(uTime * .015, 0.));
    col += uAcc * (a * b) * .12;
    vec2 g = (vUv - uGlow) * vec2(uAspect, 1.0);
    col += uAcc * exp(-dot(g, g) * 2.4) * .26;
    gl_FragColor = vec4(col, 1.0);
  }
`

export function Background() {
  const mat = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          uTop: { value: new Color() },
          uBot: { value: new Color() },
          uAcc: { value: new Color() },
          uTime: { value: 0 },
          uAspect: { value: 1 },
          uGlow: { value: new Vector2(0.7, 0.5) },
        },
      }),
    [],
  )

  useFrame((state) => {
    const u = mat.uniforms
    const s = store.s
    colorAt(s, TOP, u.uTop.value)
    colorAt(s, BOT, u.uBot.value)
    colorAt(s, ACC, u.uAcc.value)
    u.uTime.value = state.clock.elapsedTime
    u.uAspect.value = state.size.width / state.size.height
    // halo follows the emblem
    const gx = store.mobile ? 0.5 : keys(s, [[0, 0.74], [1, 0.84], [2, 0.5], [2.8, 0.76], [3.9, 0.76], [4.6, 0.5]])
    const gy = store.mobile ? 0.72 : keys(s, [[0, 0.5], [1, 0.62], [2, 0.4], [2.8, 0.52], [4.6, 0.3]])
    u.uGlow.value.set(gx + store.smx * 0.015, gy - store.smy * 0.015)
  })

  return (
    <mesh frustumCulled={false} renderOrder={-100}>
      <planeGeometry args={[2, 2]} />
      <primitive object={mat} attach="material" />
    </mesh>
  )
}
