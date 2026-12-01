'use client'

import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, DataTexture, SRGBColorSpace, ShaderMaterial, TextureLoader, Vector2, VideoTexture } from 'three'
import { store } from '../lib/store'
import { colorAt, keys, smooth } from '../lib/math'
import { clamp } from '../lib/math'
import { ACC, BOT, TOP } from './palette'

const vert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`
// Navy gradient + slow silk + halo, with two optional photographic layers:
// the hero party video (drone over the crowd) and the Xangri-lá sunset photo (section "A casa").
const frag = /* glsl */ `
  uniform vec3 uTop, uBot, uAcc;
  uniform float uTime, uAspect, uVideoMix, uImgMix, uVideoAspect, uImgAspect, uMask, uFlash, uWarm, uStreak, uStreakX, uPulse;
  uniform vec2 uGlow;
  uniform sampler2D uVideo, uImg;
  varying vec2 vUv;

  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    f = f*f*(3.-2.*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
  }
  vec2 cover(vec2 uv, float texAspect) {
    vec2 s = vec2(1.0);
    if (uAspect > texAspect) s.y = texAspect / uAspect; else s.x = uAspect / texAspect;
    return (uv - 0.5) * s + 0.5;
  }
  // brand grade: keep photo detail, push shadows to navy, warm highlights toward pink
  vec3 grade(vec3 c) {
    // golden hour: push toward amber/coral while uWarm is up, fade to the cool night grade as the page scrolls
    c *= mix(vec3(1.0), vec3(1.16, 0.93, 0.78), uWarm);
    float l = dot(c, vec3(0.299, 0.587, 0.114));
    vec3 shadow = vec3(0.02, 0.03, 0.12);
    vec3 col = mix(shadow, c, 0.82);
    col += uAcc * 0.05 * (1.0 - l);
    return col;
  }

  void main() {
    vec3 col = mix(uBot, uTop, smoothstep(0.0, 1.0, vUv.y));
    vec2 q = vec2(vUv.x * uAspect, vUv.y);
    float a = noise(q * vec2(1.2, 2.6) + vec2(uTime * .012, uTime * .02));
    float b = noise(q * vec2(2.4, 1.4) - vec2(uTime * .015, 0.));
    col += uAcc * (a * b) * .12;
    vec2 g = (vUv - uGlow) * vec2(uAspect, 1.0);
    col += uAcc * exp(-dot(g, g) * 2.4) * (.26 + uPulse * .22);

    if (uVideoMix > 0.001) {
      vec3 v = grade(texture2D(uVideo, cover(vUv, uVideoAspect)).rgb);
      // keep the left (headline) and the bottom calmer so type stays readable
      float shade = mix(0.5, 1.0, smoothstep(0.0, 0.85, vUv.x)) * mix(0.55, 1.0, smoothstep(0.0, 0.55, vUv.y));
      col = mix(col, v * shade * 0.82, uVideoMix);
    }
    if (uImgMix > 0.001) {
      vec3 im = grade(texture2D(uImg, cover(vUv, uImgAspect)).rgb);
      float shade = mix(0.42, 0.95, smoothstep(0.05, 0.75, vUv.x));
      col = mix(col, im * shade, uImgMix);
    }
    // cinematic portal: only the inside of the growing oval is visible, pink light on its edge
    vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
    float r = length(p / vec2(uMask * 1.883, uMask));
    float inside = 1.0 - smoothstep(0.985, 1.0, r);
    float rim = exp(-pow((r - 1.0) * 26.0, 2.0)) * step(uMask, 5.0);
    col = mix(vec3(0.0), col, inside);
    col += vec3(1.0, 0.18, 0.62) * rim * 1.6 * (1.0 - smoothstep(0.9, 1.3, uMask * 1.0));
    col += vec3(1.0, 0.55, 0.85) * uFlash * 0.55;
    // contained light: one thin pink line with a moving head (no flicker)
    float line = exp(-pow((vUv.y - 0.5) * 70.0, 2.0));
    float head = exp(-pow((vUv.x - uStreakX) * 4.0, 2.0));
    col += vec3(1.0, 0.1, 0.55) * line * (0.18 + head * 1.4) * uStreak;
    gl_FragColor = vec4(col, 1.0);
  }
`

const blank = () => {
  const t = new DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1)
  t.needsUpdate = true
  return t
}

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
          uVideo: { value: blank() },
          uVideoAspect: { value: 16 / 9 },
          uVideoMix: { value: 0 },
          uImg: { value: blank() },
          uImgAspect: { value: 16 / 9 },
          uImgMix: { value: 0 },
          uMask: { value: 99 },
          uFlash: { value: 0 },
          uWarm: { value: 1 },
          uStreak: { value: 0 },
          uStreakX: { value: 0 },
          uPulse: { value: 0 },
        },
      }),
    [],
  )
  const flags = useMemo(() => ({ video: null as HTMLVideoElement | null, videoReady: false, imgReady: false }), [])

  // hero video (muted, looping, inline) + section photo
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let vt: VideoTexture | null = null
    let v: HTMLVideoElement | null = null
    if (!reduced) {
      v = document.createElement('video')
      v.muted = true
      v.loop = true
      v.playsInline = true
      v.autoplay = true
      v.preload = 'auto'
      v.setAttribute('muted', '')
      v.setAttribute('playsinline', '')
      ;(
        [
          ['/media/hero.mp4', 'video/mp4'],
          ['/media/hero.webm', 'video/webm'],
        ] as const
      ).forEach(([src, type]) => {
        const s = document.createElement('source')
        s.src = src
        s.type = type
        v!.appendChild(s)
      })
      v.addEventListener('loadeddata', () => {
        vt = new VideoTexture(v!)
        vt.colorSpace = SRGBColorSpace
        vt.generateMipmaps = false
        mat.uniforms.uVideo.value = vt
        mat.uniforms.uVideoAspect.value = v!.videoWidth / v!.videoHeight
        flags.videoReady = true
      })
      v.play().catch(() => {})
      flags.video = v
    }
    const img = new TextureLoader().load('/media/xangri-la.jpg', (t) => {
      t.colorSpace = SRGBColorSpace
      mat.uniforms.uImg.value = t
      mat.uniforms.uImgAspect.value = t.image.width / t.image.height
      flags.imgReady = true
    })
    return () => {
      v?.pause()
      v?.removeAttribute('src')
      v?.load()
      vt?.dispose()
      img.dispose()
    }
  }, [mat, flags])

  const accent = useMemo(() => new Color(), [])
  const dark = useMemo(() => new Color('#05070f'), [])

  useFrame((state) => {
    const u = mat.uniforms
    const s = store.s
    const home = store.page === 'home'
    u.uTime.value = state.clock.elapsedTime
    u.uAspect.value = state.size.width / state.size.height

    if (home) {
      colorAt(s, TOP, u.uTop.value)
      colorAt(s, BOT, u.uBot.value)
      colorAt(s, ACC, u.uAcc.value)
    } else {
      // event / plain pages: night floor tinted with the event colour
      accent.set(store.accent)
      u.uTop.value.lerp(dark, 0.1)
      u.uBot.value.copy(accent).multiplyScalar(store.page === 'event' ? 0.28 : 0.13).lerp(dark, store.page === 'event' ? 0.35 : 0.5)
      u.uAcc.value.lerp(accent, 0.08)
    }

    // ---- Hora Dourada: sunset photo first, the crowd video takes over once the night starts, the photo returns in "A casa"
    const reveal = store.revealed ? 1 : smooth(Math.min(1, store.intro))
    const heroImg = home ? keys(s, [[0, 0.95], [0.75, 0.6], [1.35, 0]]) * reveal : 0
    const casaImg = home ? keys(s, [[2.4, 0], [2.85, 0.9], [3.9, 0.9], [4.35, 0]]) : 0
    u.uImgMix.value = flags.imgReady ? Math.max(heroImg, casaImg) : 0
    u.uWarm.value = home ? keys(s, [[0, 1], [0.9, 0.7], [1.6, 0], [2.4, 0], [2.85, 0.35], [3.9, 0.35], [4.35, 0]]) : 0
    const vm = home && flags.videoReady ? keys(s, [[0.55, 0], [1.2, 0.85], [2.3, 0.85], [2.75, 0]]) : 0
    u.uVideoMix.value = vm
    if (flags.video) {
      const need = home && s > 0.35 && s < 2.9
      if (!need && !flags.video.paused) flags.video.pause()
      else if (need && flags.video.paused && flags.videoReady) flags.video.play().catch(() => {})
    }

    u.uMask.value = home ? store.mask : 99
    u.uFlash.value = store.flash
    u.uStreak.value = store.streak
    u.uStreakX.value = store.streakX
    u.uPulse.value = clamp(store.kick * 0.6 + store.audio)

    const gx = store.mobile ? 0.5 : keys(s, [[0, 0.74], [1, 0.84], [2, 0.5], [2.8, 0.76], [3.9, 0.76], [4.6, 0.5]])
    const gy = store.mobile ? 0.72 : keys(s, [[0, 0.5], [1, 0.62], [2, 0.4], [2.8, 0.52], [4.6, 0.3]])
    u.uGlow.value.set(home ? gx + store.smx * 0.015 : 0.5, home ? gy - store.smy * 0.015 : 0.45)
  })

  return (
    <mesh frustumCulled={false} renderOrder={-100}>
      <planeGeometry args={[2, 2]} />
      <primitive object={mat} attach="material" />
    </mesh>
  )
}
