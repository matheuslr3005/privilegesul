import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, ShaderMaterial } from 'three'
import { store } from '../lib/store'

const vert = /* glsl */ `
  attribute vec4 aRand;
  uniform float uTime, uPixel, uSize, uSpeed, uSwirl;
  varying vec3 vC;
  varying float vA;
  void main() {
    float t = fract(uTime * uSpeed * (0.5 + aRand.x * 0.5) + aRand.x * 9.0);
    float e = pow(t, 1.5);
    float r = mix(6.2, 1.55, e);
    float ang = aRand.x * 6.2831 + t * (2.4 + uSwirl) * aRand.y + aRand.w * 6.2831;
    float y = (aRand.z - 0.5) * 2.4 * (1.0 - e * 0.75);
    vec3 p = vec3(cos(ang) * r, y, sin(ang) * r);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixel * (0.45 + aRand.x) * (1.0 - t * 0.35) * (9.0 / -mv.z);
    vA = smoothstep(0.0, 0.12, t) * (1.0 - smoothstep(0.78, 1.0, t));
    vec3 blue = vec3(0.23, 0.38, 0.95);
    vec3 pink = vec3(0.95, 0.12, 0.6);
    vec3 col = aRand.w > 0.5 ? pink : blue;
    vC = mix(col, vec3(1.0), smoothstep(0.55, 1.0, t) * 0.7);
  }
`
const frag = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vC;
  varying float vA;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float a = smoothstep(0.5, 0.0, length(c));
    a *= a;
    gl_FragColor = vec4(vC, a * vA * uOpacity);
  }
`

/**
 * "Onde as energias se encontram": blue and pink streams spiral in and converge on the emblem.
 * Lives inside the emblem group so it follows it around the page.
 */
export function Energy({ count }: { count: number }) {
  const geo = useMemo(() => {
    const g = new BufferGeometry()
    const rand = new Float32Array(count * 4)
    for (let i = 0; i < count; i++) {
      rand[i * 4] = Math.random()
      rand[i * 4 + 1] = Math.random() > 0.5 ? 1 : -1
      rand[i * 4 + 2] = Math.random()
      rand[i * 4 + 3] = Math.random()
    }
    g.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3))
    g.setAttribute('aRand', new BufferAttribute(rand, 4))
    return g
  }, [count])

  const mat = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uPixel: { value: 1 },
          uSize: { value: 15 },
          uSpeed: { value: 0.07 },
          uSwirl: { value: 0 },
          uOpacity: { value: 0.75 },
        },
      }),
    [],
  )

  useFrame((state) => {
    const u = mat.uniforms
    u.uTime.value = state.clock.elapsedTime
    u.uPixel.value = state.gl.getPixelRatio()
    u.uSwirl.value = Math.min(6, Math.abs(store.vel) * 0.004) + Math.abs(store.smx) * 0.8
    u.uSpeed.value = 0.07 + Math.min(0.12, Math.abs(store.vel) * 0.00012)
    void new Color()
  })

  return <points geometry={geo} material={mat} frustumCulled={false} rotation={[1.05, 0, 0.35]} />
}
