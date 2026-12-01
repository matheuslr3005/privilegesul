'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import {
  CanvasTexture,
  CatmullRomCurve3,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  TubeGeometry,
  NoColorSpace,
  Path,
  RepeatWrapping,
  SRGBColorSpace,
  Shape,
  Vector3,
} from 'three'
import { store } from '../lib/store'
import { clamp, damp, easeOutBack, keys, smooth } from '../lib/math'
import { Energy } from './Energy'

const TAU = Math.PI * 2

/** Face + bump maps: a pearl disc engraved with fine concentric "frisos", pink every fifth line. */
const makeFace = () => {
  const S = 1024
  const make = () => {
    const c = document.createElement('canvas')
    c.width = c.height = S
    return c
  }
  const color = make()
  const g = color.getContext('2d')!
  const base = g.createRadialGradient(S * 0.5, S * 0.4, S * 0.04, S * 0.5, S * 0.5, S * 0.52)
  base.addColorStop(0, '#ffffff')
  base.addColorStop(0.65, '#f0f3ff')
  base.addColorStop(1, '#c9d2f6')
  g.fillStyle = base
  g.fillRect(0, 0, S, S)
  for (let r = S * 0.5, i = 0; r > 24; r -= 10, i++) {
    g.beginPath()
    g.arc(S / 2, S / 2, r, 0, TAU)
    const accent = i % 5 === 0
    g.strokeStyle = accent ? 'rgba(229,1,126,0.55)' : 'rgba(25,38,110,0.12)'
    g.lineWidth = accent ? 2.4 : 1.2
    g.stroke()
  }
  const glow = g.createRadialGradient(S * 0.5, S * 1.02, 10, S * 0.5, S * 1.02, S * 0.6)
  glow.addColorStop(0, 'rgba(229,1,126,0.32)')
  glow.addColorStop(1, 'rgba(229,1,126,0)')
  g.fillStyle = glow
  g.fillRect(0, 0, S, S)
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = `rgba(20,30,90,${Math.random() * 0.045})`
    g.fillRect(Math.random() * S, Math.random() * S, 2, 2)
  }

  const bump = make()
  const b = bump.getContext('2d')!
  b.fillStyle = '#808080'
  b.fillRect(0, 0, S, S)
  for (let r = S * 0.5, i = 0; r > 24; r -= 10, i++) {
    b.beginPath()
    b.arc(S / 2, S / 2, r, 0, TAU)
    b.strokeStyle = i % 5 === 0 ? '#202020' : '#5a5a5a'
    b.lineWidth = i % 5 === 0 ? 3.5 : 2
    b.stroke()
  }
  for (let i = 0; i < 12000; i++) {
    const v = 110 + Math.random() * 40
    b.fillStyle = `rgb(${v},${v},${v})`
    b.fillRect(Math.random() * S, Math.random() * S, 2, 2)
  }

  const map = new CanvasTexture(color)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 8
  const bumpMap = new CanvasTexture(bump)
  bumpMap.colorSpace = NoColorSpace
  bumpMap.wrapS = bumpMap.wrapT = RepeatWrapping
  return { map, bumpMap }
}

const ring = (ao: number, bo: number, ai: number, bi: number, depth: number, bevel: number) => {
  const shape = new Shape()
  shape.absellipse(0, 0, ao, bo, 0, TAU, false, 0)
  const hole = new Path()
  hole.absellipse(0, 0, ai, bi, 0, TAU, true, 0)
  shape.holes.push(hole)
  const g = new ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 8,
    curveSegments: 160,
  })
  g.translate(0, 0, -depth / 2)
  return g
}

const orbitPts = (a: number, b: number) =>
  Array.from({ length: 181 }, (_, i) => new Vector3(Math.cos((i / 180) * TAU) * a, Math.sin((i / 180) * TAU) * b, 0))

/**
 * Privilège emblem v2: chrome bezel, engraved pearl face, glossy pink P with depth,
 * a pink inlay line, and a dashed orbit with a bead travelling around it.
 * Position follows scroll in the hero; in "A casa" it flies in on a short spring.
 */
export function Emblem() {
  const root = useRef<Group>(null!)
  const spin = useRef<Group>(null!)
  const orbit = useRef<Group>(null!)
  const bead = useRef<Mesh>(null!)
  const casa = useRef({ v: 0 })
  const faceMat = useRef<MeshPhysicalMaterial>(null!)
  const inlayMat = useRef<MeshBasicMaterial>(null!)
  const stem = useRef<Group>(null!)
  const orbitG = useRef<Group>(null!)

  const { map, bumpMap } = useMemo(makeFace, [])
  const rim = useMemo(() => ring(1.68, 1.0, 1.46, 0.78, 0.16, 0.05), [])
  const inlay = useMemo(() => ring(1.46, 0.78, 1.42, 0.745, 0.05, 0.01), [])
  const outerRim = useMemo(() => ring(1.8, 1.1, 1.7, 1.02, 0.04, 0.012), [])
  const pts = useMemo(() => orbitPts(2.35, 1.5), [])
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

  const bowlGeo = useMemo(() => new TubeGeometry(bowl, 72, 0.058, 16, false), [bowl])
  const bowlShadow = useMemo(() => new TubeGeometry(bowl, 72, 0.06, 14, false), [bowl])

  /** P draws itself: stem first, then the bowl. */
  const drawP = (stemP: number, bowlP: number) => {
    stem.current.scale.y = Math.max(0.0001, stemP)
    stem.current.position.y = 0.67 * (1 - stemP)
    const n = (bowlGeo.index?.count ?? 0) / 6
    bowlGeo.setDrawRange(0, Math.floor(n * bowlP) * 6)
    bowlShadow.setDrawRange(0, Math.floor(n * bowlP) * 6)
  }

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    const s = store.s
    const g = root.current
    const intro = easeOutBack(Math.min(1, store.intro))
    const m = store.mobile
    if (store.page !== 'home' && !store.cine) {
      g.visible = false
      return
    }

    // ---- cinematic opening: assemble at the centre, then fly through the oval
    if (store.cine) {
      const a = store.asm
      const S0 = m ? 0.62 : 1.15
      g.visible = a > 0.001 && store.k < store.kMax * 1.15
      if (!g.visible) return
      g.scale.setScalar(Math.max(0.0001, S0 * easeOutBack(clamp(a)) * store.k))
      g.position.set(0, 0, 0)
      spin.current.rotation.y = (1 - a) * -1.7 + Math.sin(t * 0.5) * 0.12 + store.smx * 0.25
      spin.current.rotation.x = -store.smy * 0.15
      spin.current.rotation.z = (1 - a) * 0.5
      drawP(smooth(clamp((a - 0.45) / 0.3)), smooth(clamp((a - 0.7) / 0.3)))
      faceMat.current.opacity = store.faceFade
      inlayMat.current.opacity = store.faceFade
      orbitG.current.visible = a > 0.85 && store.faceFade > 0.9
      orbit.current.rotation.z = t * 0.12
      bead.current.position.set(Math.cos(t * 0.9) * 2.35, Math.sin(t * 0.9) * 1.5, 0)
      return
    }
    drawP(1, 1)
    faceMat.current.opacity = 1
    inlayMat.current.opacity = 1
    orbitG.current.visible = true

    // hero: scroll-linked. "A casa": time-based spring, so it shows up fast the moment you arrive.
    const heroVis = keys(s, [[0, 1], [0.8, 1], [1.45, 0]])
    casa.current.v = damp(casa.current.v, s > 2.45 && s < 4.2 ? 1 : 0, 7, dt)
    const inCasa = s > 2
    const vis = inCasa ? casa.current.v : heroVis * Math.min(1, store.intro * 2)

    const heroX = m ? 0 : keys(s, [[0, 2.3], [1.2, 2.3]])
    const heroY = m ? keys(s, [[0, 1.5], [1, 3.4]]) : keys(s, [[0, 0.1], [1, 1.1], [1.5, 2.6]])
    const x = inCasa ? (m ? 0 : 2.55) : heroX
    const y = inCasa ? (m ? 1.6 : 0) + (1 - casa.current.v) * -1.2 : heroY

    const base = m ? 0.44 : 0.85
    const sc = Math.max(0.0001, vis * base * (inCasa ? 1 : intro))
    g.visible = vis > 0.01 && store.intro > 0.001
    if (!g.visible) return
    g.scale.setScalar(sc)
    g.position.set(x + store.smx * 0.12, y + Math.sin(t * 0.6) * 0.07, 0)

    spin.current.rotation.y = Math.sin(t * 0.32) * 0.3 + store.smx * 0.4 + Math.sin(s * 2.2) * 0.2 + (1 - Math.min(1, vis)) * 1.8
    spin.current.rotation.x = -store.smy * 0.22 + Math.cos(t * 0.28) * 0.05
    spin.current.rotation.z = Math.sin(t * 0.22) * 0.02

    orbit.current.rotation.z = t * 0.12
    const a = t * 0.9
    bead.current.position.set(Math.cos(a) * 2.35, Math.sin(a) * 1.5, 0)
  })

  const chrome = { color: '#ffffff', metalness: 0.9, roughness: 0.2, envMapIntensity: 3.2 } as const
  const pinkGloss = { color: '#e5017e', emissive: '#e5017e', emissiveIntensity: 0.35, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 } as const

  return (
    <group ref={root}>
      <Energy count={store.mobile ? 900 : 2200} />
      <group ref={spin}>
        {/* bezel */}
        <mesh geometry={rim}>
          <meshPhysicalMaterial {...chrome} />
        </mesh>
        <mesh geometry={outerRim} position={[0, 0, -0.02]}>
          <meshPhysicalMaterial {...chrome} roughness={0.28} />
        </mesh>
        {/* pink inlay between bezel and face */}
        <mesh geometry={inlay} position={[0, 0, 0.1]}>
          <meshBasicMaterial ref={inlayMat} color="#ff2fa0" toneMapped={false} transparent />
        </mesh>
        {/* engraved pearl face */}
        <mesh position={[0, 0, 0.075]} scale={[1.45, 0.77, 1]}>
          <circleGeometry args={[1, 160]} />
          <meshPhysicalMaterial
            ref={faceMat}
            transparent
            map={map}
            bumpMap={bumpMap}
            bumpScale={1.6}
            roughness={0.32}
            metalness={0.05}
            clearcoat={1}
            clearcoatRoughness={0.12}
            envMapIntensity={1.0}
          />
        </mesh>
        {/* the P, with a soft dark emboss behind it */}
        <group position={[-0.17, -0.06, 0.13]}>
          <group position={[0.035, -0.035, -0.035]}>
            <mesh geometry={bowlShadow}>
              <meshStandardMaterial color="#3a0a2a" transparent opacity={0.35} />
            </mesh>
          </group>
          <group ref={stem}>
            <mesh>
              <cylinderGeometry args={[0.058, 0.058, 1.34, 28]} />
              <meshPhysicalMaterial {...pinkGloss} />
            </mesh>
          </group>
          <mesh geometry={bowlGeo}>
            <meshPhysicalMaterial {...pinkGloss} />
          </mesh>
        </group>

        {/* orbit */}
        <group ref={orbitG}>
        <group ref={orbit}>
          <Line points={pts} color="#ff3aa6" lineWidth={1.3} dashed dashSize={0.16} gapSize={0.1} transparent opacity={0.9} />
          <Line points={orbitPts(2.62, 1.7)} color="#ffffff" lineWidth={0.8} transparent opacity={0.28} />
        </group>
        <mesh ref={bead}>
          <sphereGeometry args={[0.075, 24, 24]} />
          <meshBasicMaterial color="#ff5fb8" toneMapped={false} />
        </mesh>
        </group>
      </group>
    </group>
  )
}
