'use client'

import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import {
  AdditiveBlending,
  CatmullRomCurve3,
  Color,
  ConeGeometry,
  DoubleSide,
  Group,
  InstancedMesh,
  Mesh,
  Object3D,
  ShaderMaterial,
  Vector3,
} from 'three'
import type { OrbitControls as OrbitImpl } from 'three-stdlib'
import { HOTSPOTS, STOPS } from '../content/casa'
import { clamp, damp, smooth } from '../lib/math'
import { BPM } from './Background'

/**
 * Maquete conceitual da casa (REPRESENTAÇÃO ILUSTRATIVA: sem planta real). Volumes escuros e foscos, neon rosa,
 * chão refletivo, multidão instanciada. A câmera percorre 6 paradas conduzida pelo scroll (progress 0..1);
 * na última, a maquete pode ser girada (órbita com limites).
 */
const PINK = '#e5017e'
const MAG = '#ff2fa8'
const BLUE = '#3a62e0'

const beat = (t: number) => {
  const b = (t * BPM) / 60
  return Math.pow(1 - (b - Math.floor(b)), 3)
}

const neon = (c: string, i = 2.2) => new Color(c).multiplyScalar(i)

function Box({ p, s, c = '#0d0716', metal = 0.5, rough = 0.35, emissive, ei = 1, op = 1 }: { p: [number, number, number]; s: [number, number, number]; c?: string; metal?: number; rough?: number; emissive?: string; ei?: number; op?: number }) {
  return (
    <mesh position={p}>
      <boxGeometry args={s} />
      <meshStandardMaterial color={c} metalness={metal} roughness={rough} emissive={emissive ?? '#000'} emissiveIntensity={emissive ? ei : 0} transparent={op < 1} opacity={op} />
    </mesh>
  )
}
const Glow = ({ p, s, c = PINK, i = 2.4 }: { p: [number, number, number]; s: [number, number, number]; c?: string; i?: number }) => (
  <mesh position={p}>
    <boxGeometry args={s} />
    <meshBasicMaterial color={neon(c, i)} toneMapped={false} />
  </mesh>
)

const beamMat = (color: string) =>
  new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    side: DoubleSide,
    uniforms: { uColor: { value: new Color(color) }, uOpacity: { value: 0.25 } },
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uOpacity; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float along=pow(clamp(vUv.y,0.,1.),1.3); float edge=pow(abs(dot(vN,vV)),1.5); gl_FragColor=vec4(uColor*(1.+along), along*edge*uOpacity); }`,
  })

/** LED wall: animated bands of pink and blue, pulsing with the beat. */
function LedWall() {
  const mat = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: { uT: { value: 0 }, uB: { value: 0 } },
        vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
        fragmentShader: `uniform float uT,uB; varying vec2 vUv;
          void main(){
            vec2 p=vUv; float t=uT;
            float bands=0.5+0.5*sin(p.x*9.+t*1.4+sin(p.y*5.+t)*1.5);
            vec3 pink=vec3(.9,.0,.49)*1.5, blue=vec3(.23,.38,.95)*1.3, mag=vec3(1.,.18,.66)*1.6;
            vec3 c=mix(pink,blue,bands); c=mix(c,mag,smoothstep(.6,1.,sin(p.y*7.-t*2.)*.5+.5));
            float grid=step(.94,fract(p.x*60.))+step(.94,fract(p.y*28.)); c*=1.-grid*.5;
            c*=.55+.5*uB; c+=vec3(1.,.8,.9)*pow(uB,2.)*.15;
            gl_FragColor=vec4(c,1.);
          }`,
      }),
    [],
  )
  useFrame((s) => {
    mat.uniforms.uT.value = s.clock.elapsedTime
    mat.uniforms.uB.value = beat(s.clock.elapsedTime)
  })
  return (
    <mesh position={[0, 10.5, -41.2]}>
      <planeGeometry args={[34, 13]} />
      <primitive object={mat} attach="material" toneMapped={false} />
    </mesh>
  )
}

function Rig({ mobile }: { mobile: boolean }) {
  const lasers = useRef<Group>(null!)
  const beams = useRef<Group>(null!)
  const mats = useMemo(() => [PINK, MAG, BLUE, PINK, MAG].map(beamMat), [])
  const cone = useMemo(() => {
    const g = new ConeGeometry(5.5, 46, 32, 1, true)
    g.translate(0, -23, 0)
    return g
  }, [])
  useFrame((s) => {
    const t = s.clock.elapsedTime
    const b = beat(t)
    lasers.current?.children.forEach((c, i) => {
      c.rotation.z = Math.sin(t * (0.5 + i * 0.07) + i) * 0.9
      c.rotation.x = -0.55 + Math.cos(t * (0.4 + i * 0.05) + i * 2) * 0.35
    })
    beams.current?.children.forEach((c, i) => {
      c.rotation.z = Math.sin(t * (0.3 + i * 0.05) + i * 1.7) * 0.55
      c.rotation.x = -0.35 + Math.cos(t * 0.25 + i) * 0.25
      mats[i].uniforms.uOpacity.value = 0.16 + b * 0.22
    })
  })
  const n = mobile ? 8 : 14
  return (
    <>
      <group ref={lasers} position={[0, 15.5, -36]}>
        {Array.from({ length: n }, (_, i) => (
          <group key={i} position={[(i - (n - 1) / 2) * (mobile ? 4.4 : 2.7), 0, 0]}>
            <mesh position={[0, 0, 40]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.045, 0.045, 80, 4]} />
              <meshBasicMaterial color={neon(i % 3 === 1 ? MAG : PINK, 2.6)} toneMapped={false} transparent opacity={0.9} blending={AdditiveBlending} depthWrite={false} />
            </mesh>
          </group>
        ))}
      </group>
      <group ref={beams} position={[0, 15.8, -36]}>
        {mats.map((m, i) => (
          <group key={i} position={[(i - 2) * 8, 0, 0]}>
            <mesh geometry={cone} material={m} rotation={[-0.5, 0, 0]} />
          </group>
        ))}
      </group>
    </>
  )
}

function Crowd({ count }: { count: number }) {
  const mesh = useRef<InstancedMesh>(null!)
  const dummy = useMemo(() => new Object3D(), [])
  const data = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        // denser towards the stage
        const u = Math.pow(Math.random(), 1.6)
        return { x: (Math.random() - 0.5) * 44, z: 12 - u * 34, ph: Math.random() * 6.28, h: 0.9 + Math.random() * 0.25, i }
      }),
    [count],
  )
  useLayoutEffect(() => {
    const c = new Color()
    data.forEach((d, i) => {
      c.setHSL(0.82 + Math.random() * 0.08, 0.5, 0.05 + Math.random() * 0.05)
      mesh.current.setColorAt(i, c)
    })
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true
  }, [data])
  useFrame((s) => {
    const t = s.clock.elapsedTime
    const w = (BPM / 60) * Math.PI * 2 * 0.5
    data.forEach((d, i) => {
      const bob = Math.abs(Math.sin(t * w + d.ph)) * 0.32
      dummy.position.set(d.x, 1.4 * d.h + bob, d.z)
      dummy.scale.set(1, d.h, 1)
      dummy.rotation.set(0, 0, Math.sin(t * w * 0.5 + d.ph) * 0.06)
      dummy.updateMatrix()
      mesh.current.setMatrixAt(i, dummy.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
      <capsuleGeometry args={[0.5, 1.1, 3, 8]} />
      <meshStandardMaterial color="#1a0d2a" roughness={0.8} metalness={0.1} emissive="#3a0a3a" emissiveIntensity={0.35} />
    </instancedMesh>
  )
}

function Palm({ p, h = 8 }: { p: [number, number, number]; h?: number }) {
  return (
    <group position={p}>
      <mesh position={[0, h / 2, 0]}>
        <cylinderGeometry args={[0.2, 0.32, h, 6]} />
        <meshStandardMaterial color="#1a1020" roughness={0.9} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[Math.cos(i * 1.256) * 1.5, h, Math.sin(i * 1.256) * 1.5]} rotation={[Math.sin(i * 1.256) * 0.9, 0, -Math.cos(i * 1.256) * 0.9]}>
          <coneGeometry args={[0.55, 3.6, 4]} />
          <meshStandardMaterial color="#0e2a2a" roughness={0.8} emissive="#06201f" emissiveIntensity={0.5} />
        </mesh>
      ))}
    </group>
  )
}

function Maquete({ mobile }: { mobile: boolean }) {
  const pulse = useRef<any>(null)
  const stageLight = useRef<any>(null)
  useFrame((s) => {
    const b = beat(s.clock.elapsedTime)
    if (stageLight.current) stageLight.current.intensity = 160 + b * 360
    if (pulse.current) pulse.current.intensity = 0.18 + b * 0.18
  })
  return (
    <>
      <ambientLight ref={pulse} intensity={0.2} color="#6a4aff" />
      <pointLight ref={stageLight} position={[0, 14, -30]} color={PINK} intensity={200} distance={90} decay={1.6} />
      <pointLight position={[-30, 8, -4]} color={MAG} intensity={70} distance={50} decay={1.6} />
      <pointLight position={[32, 8, -8]} color={BLUE} intensity={70} distance={50} decay={1.6} />
      <pointLight position={[0, 6, 28]} color={MAG} intensity={60} distance={40} decay={1.6} />

      {/* ground + grid */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[420, 420]} />
        <meshStandardMaterial color="#06040c" roughness={0.95} />
      </mesh>
      <gridHelper args={[320, 64, '#5a0a46', '#1b0a2a']} position={[0, 0.01, 0]} />

      {/* pista */}
      <Box p={[0, 0.2, -6]} s={[58, 0.4, 46]} c="#0e0818" metal={0.7} rough={0.22} />
      {[-18, -9, 0, 9, 18].map((x) => (
        <Glow key={x} p={[x, 0.45, -6]} s={[0.12, 0.02, 44]} c={BLUE} i={1.2} />
      ))}

      {/* stage + truss + led */}
      <Box p={[0, 1.6, -33]} s={[40, 3.2, 14]} c="#10091c" metal={0.6} rough={0.3} />
      <Glow p={[0, 3.25, -26]} s={[40, 0.12, 0.12]} />
      <LedWall />
      <Box p={[0, 16, -36]} s={[42, 0.9, 1.4]} c="#14102a" metal={0.8} rough={0.3} />
      {[-20, 20].map((x) => (
        <Box key={x} p={[x, 9, -36]} s={[1.2, 18, 1.2]} c="#14102a" metal={0.8} rough={0.3} />
      ))}
      <Rig mobile={mobile} />

      {/* sidestage */}
      {[-1, 1].map((sx) => (
        <group key={sx}>
          <Box p={[sx * 27, 1.4, -31]} s={[11, 2.8, 11]} c="#120a22" metal={0.6} rough={0.3} />
          <Glow p={[sx * 27, 2.85, -25.4]} s={[11, 0.1, 0.1]} c={MAG} />
          <Glow p={[sx * 21.6, 2.85, -31]} s={[0.1, 0.1, 11]} c={MAG} />
        </group>
      ))}

      {/* VIP deck: elevated, facing the stage */}
      <Box p={[34, 1.3, -10]} s={[15, 2.6, 24]} c="#120a22" metal={0.6} rough={0.3} />
      <Glow p={[26.6, 2.7, -10]} s={[0.12, 0.12, 24]} c={PINK} />
      <Box p={[27, 3.6, -10]} s={[0.2, 1.8, 24]} c="#8ad0ff" op={0.18} metal={0.2} rough={0.1} />
      {[-18, -11, -4, 3].map((z) => (
        <mesh key={z} position={[35, 3.0, z]}>
          <cylinderGeometry args={[1.1, 1.1, 0.5, 12]} />
          <meshStandardMaterial color="#1c1030" metalness={0.5} roughness={0.3} emissive={PINK} emissiveIntensity={0.25} />
        </mesh>
      ))}

      {/* camarotes: row of glass boxes with their own bars */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <group key={i} position={[-37, 0, -24 + i * 9.4]}>
          <Box p={[0, 1.7, 0]} s={[11, 3.4, 8]} c="#120a22" metal={0.6} rough={0.3} />
          <Box p={[5.6, 1.9, 0]} s={[0.15, 2.4, 7.4]} c="#8ad0ff" op={0.16} metal={0.2} rough={0.1} />
          <Glow p={[5.6, 3.45, 0]} s={[0.12, 0.12, 8]} c={MAG} />
          <Box p={[-3.6, 1.2, 0]} s={[2, 2.4, 6.4]} c="#1c1030" emissive={PINK} ei={0.35} />
        </group>
      ))}

      {/* bares + praça gastronômica */}
      {[-15, 15].map((x) => (
        <group key={x}>
          <Box p={[x, 1.3, 8]} s={[16, 2.6, 3.4]} c="#14102a" metal={0.6} rough={0.3} />
          <Glow p={[x, 2.65, 6.25]} s={[16, 0.1, 0.1]} c={BLUE} i={1.8} />
        </group>
      ))}
      {[-9, -4.5, 0, 4.5, 9].map((x, i) => (
        <group key={x} position={[x, 0, 26 + (i % 2) * 3]}>
          <Box p={[0, 1.5, 0]} s={[3.6, 3, 3.6]} c="#14102a" metal={0.5} rough={0.35} />
          <Glow p={[0, 3.1, 0]} s={[4.2, 0.18, 4.2]} c={i % 2 ? MAG : PINK} i={1.8} />
        </group>
      ))}

      {/* entrada: portal com letreiro */}
      {[-9, 9].map((x) => (
        <Box key={x} p={[x, 6, 46]} s={[2.4, 12, 2.4]} c="#14102a" metal={0.7} rough={0.3} />
      ))}
      <Box p={[0, 12.2, 46]} s={[22, 2.6, 2.4]} c="#14102a" metal={0.7} rough={0.3} />
      <Glow p={[0, 12.2, 47.3]} s={[14, 1.1, 0.12]} c={PINK} i={3} />
      <mesh position={[0, 0.03, 60]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 36]} />
        <meshStandardMaterial color="#120a22" roughness={0.5} metalness={0.4} emissive={PINK} emissiveIntensity={0.1} />
      </mesh>
      {[-5, 5].map((x) => (
        <Glow key={x} p={[x, 0.08, 60]} s={[0.12, 0.02, 36]} c={MAG} i={1.6} />
      ))}

      {/* área externa: lago, deck, palmeiras */}
      <mesh position={[50, 0.06, 26]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.4, 1, 1]}>
        <circleGeometry args={[14, 48]} />
        <meshStandardMaterial color="#0c1f4a" metalness={0.9} roughness={0.08} emissive="#0a1a52" emissiveIntensity={0.35} />
      </mesh>
      <Box p={[34, 0.25, 34]} s={[20, 0.5, 12]} c="#1a1226" metal={0.4} rough={0.5} />
      {[28, 34, 40].map((x) => (
        <Box key={x} p={[x, 0.9, 34]} s={[3, 0.8, 2]} c="#1c1030" emissive={MAG} ei={0.4} />
      ))}
      {[[26, 22], [32, 16], [58, 14], [60, 38], [40, 46]].map(([x, z], i) => (
        <Palm key={i} p={[x, 0, z]} h={7 + (i % 3)} />
      ))}
    </>
  )
}

export type CasaApi = { setProgress: (p: number) => void }

function Camera({ progress, aerialRef, orbit }: { progress: React.MutableRefObject<number>; aerialRef: React.MutableRefObject<boolean>; orbit: React.MutableRefObject<OrbitImpl | null> }) {
  const { camera } = useThree()
  const curves = useMemo(() => {
    const cam = new CatmullRomCurve3(STOPS.map((s) => new Vector3(...s.cam)), false, 'catmullrom', 0.5)
    const look = new CatmullRomCurve3(STOPS.map((s) => new Vector3(...s.look)), false, 'catmullrom', 0.5)
    return { cam, look }
  }, [])
  const sm = useRef(0)
  const tmpP = useMemo(() => new Vector3(), [])
  const tmpL = useMemo(() => new Vector3(), [])
  useFrame((s, dt) => {
    sm.current = damp(sm.current, progress.current, 6, dt)
    const N = STOPS.length
    const f = sm.current * (N - 1)
    const i = Math.min(N - 2, Math.floor(f))
    const local = f - i
    // dwell near each stop, glide between them
    const e = smooth(clamp((local - 0.16) / 0.68))
    const u = (i + e) / (N - 1)
    const inAerial = sm.current > 0.985
    aerialRef.current = inAerial
    if (inAerial && orbit.current?.enabled) return // the user is steering
    curves.cam.getPoint(u, tmpP)
    curves.look.getPoint(u, tmpL)
    // subtle handheld sway
    const t = s.clock.elapsedTime
    tmpP.x += Math.sin(t * 0.4) * 0.25
    tmpP.y += Math.cos(t * 0.5) * 0.12
    camera.position.copy(tmpP)
    camera.lookAt(tmpL)
    if (orbit.current) orbit.current.target.copy(tmpL)
  })
  return null
}

/**
 * Projects each hotspot to screen space and writes it straight to the DOM pins that Casa.tsx renders over the canvas.
 * (Plain DOM instead of drei's Html: no second React root to tear down when the canvas unmounts.)
 */
function PinProjector({ pinEls }: { pinEls: React.MutableRefObject<Record<string, HTMLElement | null>> }) {
  const v = useMemo(() => new Vector3(), [])
  useFrame(({ camera, size }) => {
    for (const h of HOTSPOTS) {
      const el = pinEls.current[h.id]
      if (!el) continue
      v.set(h.pos[0], h.pos[1], h.pos[2]).project(camera)
      const ok = v.z > -1 && v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1
      el.style.transform = `translate3d(${((v.x * 0.5 + 0.5) * size.width).toFixed(1)}px, ${((-v.y * 0.5 + 0.5) * size.height).toFixed(1)}px, 0) translate(-50%, -50%)`
      el.style.visibility = ok ? 'visible' : 'hidden'
    }
  })
  return null
}

export default function CasaScene({
  progress,
  visible,
  stop,
  hot,
  onHot,
  mobile,
  apiRef,
  pinEls,
}: {
  progress: React.MutableRefObject<number>
  visible: boolean
  stop: number
  hot: string | null
  onHot: (id: string | null) => void
  mobile: boolean
  apiRef?: React.MutableRefObject<CasaApi | null>
  pinEls: React.MutableRefObject<Record<string, HTMLElement | null>>
}) {
  const aerial = useRef(false)
  const orbit = useRef<OrbitImpl | null>(null)
  const post = !mobile

  useEffect(() => {
    if (apiRef) apiRef.current = { setProgress: (p) => (progress.current = p) }
  }, [apiRef, progress])

  return (
    <Canvas
      className="casa__canvas"
      dpr={[1, mobile ? 1.5 : 1.75]}
      frameloop={visible ? 'always' : 'never'}
      camera={{ position: STOPS[0].cam, fov: mobile ? 58 : 46, near: 0.5, far: 600 }}
      gl={{ antialias: !mobile, powerPreference: 'high-performance', preserveDrawingBuffer: true }}
    >
      <color attach="background" args={['#05030f']} />
      <fog attach="fog" args={['#05030f', 90, 330]} />
      <Maquete mobile={mobile} />
      <Crowd count={mobile ? 300 : 720} />
      <Camera progress={progress} aerialRef={aerial} orbit={orbit} />
      {/* aerial view: horizontal orbit only, so vertical swipes and the wheel keep scrolling the page */}
      <OrbitControls
        ref={orbit as never}
        enabled={stop === STOPS.length - 1}
        enablePan={false}
        enableZoom={false}
        minPolarAngle={0.62}
        maxPolarAngle={0.62}
        minAzimuthAngle={-1.25}
        maxAzimuthAngle={1.25}
        enableDamping
        dampingFactor={0.08}
        onUpdate={(c) => {
          c.domElement && ((c.domElement as HTMLElement).style.touchAction = 'pan-y')
        }}
      />
      <PinProjector pinEls={pinEls} />
      {post && (
        <EffectComposer multisampling={0} enableNormalPass={false}>
          <Bloom intensity={0.9} luminanceThreshold={0.7} luminanceSmoothing={0.25} mipmapBlur radius={0.7} />
          <Vignette eskil={false} offset={0.3} darkness={0.75} />
        </EffectComposer>
      )}
    </Canvas>
  )
}
