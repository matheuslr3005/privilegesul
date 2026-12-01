'use client'

import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import { PerformanceMonitor } from '@react-three/drei'
import { store } from '../lib/store'
import { tickAudio } from '../lib/audio'
import { Background } from './Background'

/** Drives rendering manually so the stage can sleep while the 3D tour of the house owns the GPU. */
function Loop() {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    let raf = 0
    const tick = () => {
      if (!store.pauseMain) invalidate()
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [invalidate])
  return null
}

function Rig() {
  useFrame((state, dt) => {
    tickAudio()
    store.smx += (store.mx - store.smx) * Math.min(1, dt * 3)
    store.smy += (store.my - store.smy) * Math.min(1, dt * 3)
    if (!store.glReady && state.clock.elapsedTime > 0.4) store.glReady = true
  })
  return null
}

function Post() {
  const bloom = useRef<any>(null)
  useFrame(() => {
    if (bloom.current) bloom.current.intensity = 0.55 + store.flash * 1.6 + (store.reduced ? 0 : store.kick * 0.35 + store.audio * 0.3)
  })
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom ref={bloom} intensity={0.55} luminanceThreshold={0.62} luminanceSmoothing={0.3} mipmapBlur radius={0.7} />
      <Vignette eskil={false} offset={0.3} darkness={0.7} />
    </EffectComposer>
  )
}

export function Stage() {
  const [dpr, setDpr] = useState(store.mobile ? 1.25 : 1.6)
  useEffect(() => {
    document.documentElement.dataset.gl = 'on'
  }, [])
  return (
    <div className="stage" aria-hidden>
      <Canvas
        dpr={[1, dpr]}
        frameloop="demand"
        camera={{ position: [0, 0, 8.5], fov: 38, near: 0.1, far: 60 }}
        gl={{ antialias: false, powerPreference: 'high-performance', alpha: false }}
        flat
      >
        <PerformanceMonitor onDecline={() => setDpr(1.0)} onIncline={() => setDpr(store.mobile ? 1.25 : 1.6)} />
        <Loop />
        <Rig />
        <Background />
        <Post />
      </Canvas>
    </div>
  )
}
