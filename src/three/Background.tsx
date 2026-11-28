import { useMemo, useRef } from 'react'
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
const frag = /* glsl */ `
  uniform vec3 uTop, uBot, uAcc;
  uniform float uTime, uPulse, uAspect;
  uniform vec2 uGlow;
  varying vec2 vUv;

  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    f = f*f*(3.-2.*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
  }

  void main() {
    vec3 col = mix(uBot, uTop, smoothstep(0.0, 0.95, vUv.y));
    // slow volumetric smoke
    vec2 q = vec2(vUv.x * uAspect, vUv.y);
    float n = noise(q * 2.2 + vec2(uTime * .03, -uTime * .05)) * .6 + noise(q * 4.5 - uTime * .04) * .4;
    col += uAcc * n * .08;
    // glow behind the hero object
    vec2 g = (vUv - uGlow) * vec2(uAspect, 1.0);
    float d = length(g);
    float glow = exp(-d * d * 3.2);
    col += uAcc * glow * (.28 + uPulse * .35);
    gl_FragColor = vec4(col, 1.0);
  }
`

export function Background() {
  const top = useRef(new Color())
  const bot = useRef(new Color())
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
          uPulse: { value: 0 },
          uAspect: { value: 1 },
          uGlow: { value: new Vector2(0.5, 0.55) },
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
    u.uPulse.value = Math.max(store.kick * 0.5, store.audio)
    u.uAspect.value = state.size.width / state.size.height
    // glow follows the hero emblem, then the disco ball, then sits bottom-center
    const gx = store.mobile ? 0.5 : keys(s, [[0, 0.5], [1.2, 0.5], [2.6, 0.5], [3.2, 0.74], [3.9, 0.74], [4.4, 0.5]])
    const gy = keys(s, [[0, 0.56], [1, 0.4], [2, 0.5], [3, 0.52], [4.2, 0.5], [5, 0.2]])
    u.uGlow.value.set(gx + store.smx * 0.03, gy - store.smy * 0.03)
    void top
    void bot
  })

  return (
    <mesh frustumCulled={false} renderOrder={-100}>
      <planeGeometry args={[2, 2]} />
      <primitive object={mat} attach="material" />
    </mesh>
  )
}
