'use client'

import { useEffect, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei'
import { Bloom, EffectComposer, Noise, Vignette } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import { useState } from 'react'
import { store } from '../lib/store'
import { tickAudio } from '../lib/audio'
import { Background } from './Background'
import { Emblem } from './Emblem'
import { Energy } from './Energy'

/** Soft, static studio light: cool key from the top-left, warm-white fill on the right. */
function Studio() {
  return (
    <Environment resolution={256} frames={1} background={false}>
      <Lightformer form="rect" intensity={6} position={[-4, 5, 3]} rotation-x={Math.PI / 2.4} scale={[10, 4, 1]} color="#dfe8ff" />
      <Lightformer form="rect" intensity={3.4} position={[6, 1, 3]} rotation-y={-Math.PI / 2.2} scale={[6, 5, 1]} color="#fff4e6" />
      <Lightformer form="rect" intensity={2.2} position={[-7, -1, -2]} rotation-y={Math.PI / 2} scale={[6, 4, 1]} color="#e5017e" />
      <Lightformer form="ring" intensity={1.2} position={[0, 0, -8]} scale={6} color="#ffffff" />
    </Environment>
  )
}

function Rig() {
  useFrame((state, dt) => {
    tickAudio()
    store.smx += (store.mx - store.smx) * Math.min(1, dt * 3)
    store.smy += (store.my - store.smy) * Math.min(1, dt * 3)
    const cam = state.camera
    cam.position.x += (store.smx * 0.25 - cam.position.x) * Math.min(1, dt * 2)
    cam.position.y += (-store.smy * 0.15 - cam.position.y) * Math.min(1, dt * 2)
    cam.lookAt(0, 0, 0)
    if (!store.glReady && state.clock.elapsedTime > 0.6) store.glReady = true
  })
  return null
}

function Post() {
  const bloom = useRef<any>(null)
  useFrame(() => {
    // light bursts during the opening
    if (bloom.current) bloom.current.intensity = 0.7 + store.flash * 3.2 + (store.reduced ? 0 : store.kick * 0.45 + store.audio * 0.35)
  })
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom ref={bloom} intensity={0.7} luminanceThreshold={0.55} luminanceSmoothing={0.3} mipmapBlur radius={0.6} />
      <Noise opacity={0.045} blendFunction={BlendFunction.SOFT_LIGHT} />
      <Vignette eskil={false} offset={0.3} darkness={0.75} />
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
        <Energy intro count={store.mobile ? 1800 : 3600} />
        <Emblem />
        <Post />
      </Canvas>
    </div>
  )
}
