import { useEffect, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei'
import { Bloom, ChromaticAberration, EffectComposer, Noise, Vignette } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import { Color, Group, Vector2 } from 'three'
import { store } from '../lib/store'
import { colorAt } from '../lib/math'
import { ACC } from './palette'
import { Background } from './Background'
import { Emblem } from './Emblem'
import { Beams } from './Beams'
import { Dust } from './Dust'
import { DiscoBall } from './DiscoBall'
import { useState } from 'react'

/** Animated studio lighting used for reflections on every metal surface. */
function Studio() {
  const rig = useRef<Group>(null!)
  const a = useRef<any>(null)
  const b = useRef<any>(null)
  const col = useRef(new Color())
  useFrame((state) => {
    const t = state.clock.elapsedTime
    rig.current.rotation.y = t * 0.25
    colorAt(store.s, ACC, col.current)
    // Lightformer pre-multiplies its color by `intensity`, so we do the same here
    a.current?.material.color.copy(col.current).multiplyScalar(7)
    b.current?.material.color.set('#ff2442').multiplyScalar(4)
  })
  return (
    <Environment resolution={256} frames={Infinity} background={false}>
      <group ref={rig}>
        <Lightformer form="rect" intensity={7} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[14, 4, 1]} color="#ffffff" />
        <Lightformer ref={a} form="rect" intensity={7} position={[-7, 1, -2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} color="#3f6cff" />
        <Lightformer ref={b} form="rect" intensity={7} position={[7, 0, 2]} rotation-y={-Math.PI / 2} scale={[8, 2.5, 1]} color="#ff2442" />
        <Lightformer form="ring" intensity={4} position={[0, 0, -8]} scale={6} color="#ffffff" />
        <Lightformer form="rect" intensity={3} position={[0, -5, 3]} rotation-x={-Math.PI / 2} scale={[10, 3, 1]} color="#8aa6ff" />
      </group>
    </Environment>
  )
}

function Rig() {
  useFrame((state, dt) => {
    // pointer smoothing + camera parallax
    store.smx += (store.mx - store.smx) * Math.min(1, dt * 4)
    store.smy += (store.my - store.smy) * Math.min(1, dt * 4)
    const cam = state.camera
    cam.position.x += (store.smx * 0.45 - cam.position.x) * Math.min(1, dt * 3)
    cam.position.y += (-store.smy * 0.28 - cam.position.y) * Math.min(1, dt * 3)
    cam.lookAt(0, 0, 0)
    if (!store.glReady && state.clock.elapsedTime > 0.6) store.glReady = true
  })
  return null
}

function Post() {
  const ca = useRef<any>(null)
  const bloom = useRef<any>(null)
  const offset = useRef(new Vector2(0.0006, 0.0006))
  useFrame(() => {
    const v = Math.min(0.004, Math.abs(store.vel) * 0.000012 + store.kick * 0.0009)
    offset.current.set(0.0005 + v, 0.0005 + v * 0.6)
    if (ca.current) ca.current.offset.copy(offset.current)
    if (bloom.current) bloom.current.intensity = 0.95 + store.kick * 0.55 + store.audio * 0.5
  })
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom ref={bloom} intensity={1} luminanceThreshold={0.32} luminanceSmoothing={0.35} mipmapBlur radius={0.72} />
      <ChromaticAberration ref={ca} offset={offset.current} radialModulation={false} modulationOffset={0} />
      <Noise opacity={0.07} blendFunction={BlendFunction.SOFT_LIGHT} />
      <Vignette eskil={false} offset={0.25} darkness={0.85} />
    </EffectComposer>
  )
}

export function Stage() {
  const [dpr, setDpr] = useState(1.6)
  useEffect(() => {
    document.documentElement.dataset.gl = 'on'
  }, [])
  return (
    <div className="stage" aria-hidden>
      <Canvas
        dpr={[1, dpr]}
        camera={{ position: [0, 0, 8.5], fov: 38, near: 0.1, far: 60 }}
        gl={{ antialias: false, powerPreference: 'high-performance', alpha: false }}
        flat
      >
        <PerformanceMonitor onDecline={() => setDpr(1.1)} onIncline={() => setDpr(1.6)} />
        <Background />
        <Studio />
        <Rig />
        <Beams />
        <Dust count={store.mobile ? 700 : 1400} />
        <Emblem />
        <DiscoBall />
        <Post />
      </Canvas>
    </div>
  )
}
