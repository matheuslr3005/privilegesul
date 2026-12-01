'use client'

import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, DataTexture, SRGBColorSpace, ShaderMaterial, Vector2, VideoTexture } from 'three'
import { store } from '../lib/store'
import { colorAt, keys, smooth, clamp } from '../lib/math'
import { FEATURES } from '../lib/features'
import { ACC, BOT, TOP } from './palette'

export const BPM = 124

const vert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`

/**
 * The room. One full-screen shader, no geometry:
 *  - base gradient + slow haze
 *  - 6 volumetric beams and 2 laser fans sweeping from a rig above, in pink / magenta with a touch of blue
 *  - the crowd: layered silhouettes with raised arms, rim-lit by the beams
 *  - a pulse at BPM, a controlled strobe (driven from JS, never faster than ~3 Hz) and an optional dimmed video
 */
const frag = /* glsl */ `
  precision highp float;
  uniform vec3 uTop, uBot, uAcc, uC1, uC2, uAmb;
  uniform float uTime, uAspect, uLights, uFlash, uShow, uPulse, uAmbMix, uCrowd, uVideoMix, uVideoAspect, uLow;
  uniform vec2 uPar, uGlow;
  uniform sampler2D uVideo;
  varying vec2 vUv;

  float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    f = f*f*(3.-2.*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
  }
  float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * noise(p); p *= 2.02; a *= .5; } return s; }
  vec2 cover(vec2 uv, float texAspect) {
    vec2 s = vec2(1.0);
    if (uAspect > texAspect) s.y = texAspect / uAspect; else s.x = uAspect / texAspect;
    return (uv - 0.5) * s + 0.5;
  }

  // a cone of light from origin o towards angle a; returns brightness at p
  float beam(vec2 p, vec2 o, float a, float w0, float spread) {
    vec2 d = vec2(cos(a), sin(a));
    vec2 v = p - o;
    float along = dot(v, d);
    float perp = abs(v.x * d.y - v.y * d.x);
    float w = w0 + max(along, 0.0) * spread;
    float core = exp(-pow(perp / w, 2.0));
    return core * smoothstep(0.0, 0.12, along) * exp(-max(along, 0.0) * 0.85) / (1.0 + along * 1.4);
  }
  float laser(vec2 p, vec2 o, float a) {
    vec2 d = vec2(cos(a), sin(a));
    vec2 v = p - o;
    float along = dot(v, d);
    float perp = abs(v.x * d.y - v.y * d.x);
    return exp(-pow(perp / 0.0032, 2.0)) * step(0.0, along) * exp(-along * 0.35) + exp(-pow(perp / 0.02, 2.0)) * step(0.0, along) * 0.12 * exp(-along * .6);
  }

  // crowd silhouette layer: heads + raised arms. returns coverage 0..1
  float crowdLayer(vec2 p, float freq, float base, float seed, float t, float sc) {
    float x = p.x * freq;
    float cov = 0.0;
    for (int k = 0; k < 3; k++) {
      float cell = floor(x) + float(k) - 1.0;
      float r1 = hash(vec2(cell, seed)), r2 = hash(vec2(cell, seed + 7.3)), r3 = hash(vec2(cell, seed + 3.1));
      float cx = (cell + 0.2 + r1 * 0.6) / freq;
      float cy = base + r2 * 0.05;
      float hr = (0.0135 + r3 * 0.005) * sc;
      vec2 q = (p - vec2(cx, cy)) / vec2(hr * 0.9, hr * 1.12);
      cov = max(cov, 1.0 - smoothstep(0.85, 1.0, length(q)));
      // shoulders
      vec2 sh = (p - vec2(cx, cy - hr * 2.6)) / vec2(hr * 2.4, hr * 2.7);
      cov = max(cov, 1.0 - smoothstep(0.85, 1.0, length(sh)));
      // raised arm on ~45% of people, waving to the beat
      if (r1 > 0.55) {
        float side = r2 > 0.5 ? 1.0 : -1.0;
        float wave = sin(t * 3.1 + cell * 1.7) * 0.012 * sc;
        float ax = cx + side * hr * 1.5 + wave * (0.6 + r3);
        float top = cy + hr * (2.6 + r3 * 2.4) + 0.004 * sin(t * 6.2 + cell);
        float arm = (1.0 - smoothstep(0.0, 0.0048 * sc, abs(p.x - mix(cx + side * hr * 1.3, ax, smoothstep(cy, top, p.y))))) * step(cy - hr, p.y) * step(p.y, top);
        float hand = 1.0 - smoothstep(0.9, 1.0, length((p - vec2(ax, top)) / vec2(0.0075, 0.0105) / sc));
        cov = max(cov, max(arm, hand));
      }
    }
    return cov;
  }

  void main() {
    vec2 uv = vUv;
    vec2 p = (uv - 0.5) * vec2(uAspect, 1.0);
    float t = uTime;
    float bt = fract(t * ${(BPM / 60).toFixed(5)});
    float kick = pow(1.0 - bt, 3.0) * uPulse;

    // base: night gradient + drifting haze
    vec3 col = mix(uBot, uTop, smoothstep(0.0, 1.0, uv.y));
    col = mix(col, col * 0.6 + uAmb * 0.35, uAmbMix);
    vec2 q = p * vec2(1.3, 2.2);
    float haze = fbm(q * 1.8 + vec2(t * 0.025, -t * 0.045)) * 0.65 + fbm(q * 3.4 - vec2(t * 0.04, 0.0)) * 0.35;
    vec3 acc = mix(uAcc, uAmb, uAmbMix);
    col += acc * (haze - 0.3) * 0.16;
    vec2 g = (uv - uGlow) * vec2(uAspect, 1.0);
    col += acc * exp(-dot(g, g) * 2.6) * (0.18 + kick * 0.12);

    // optional dimmed video (placeholder crowd) under the lights
    if (uVideoMix > 0.001) {
      vec3 v = texture2D(uVideo, cover(uv, uVideoAspect)).rgb;
      float l = dot(v, vec3(0.299, 0.587, 0.114));
      v = mix(vec3(l) * vec3(0.55, 0.35, 0.7), v, 0.55) * 0.5;
      col = mix(col, col + v, uVideoMix);
    }

    // ---- stage lights (rig above the frame, a little parallax)
    vec2 lp = p + uPar * 0.05;
    vec3 light = vec3(0.0);
    float lit = uShow * uLights;
    if (lit > 0.002) {
      float hz = 0.55 + haze * 0.9; // beams read through the haze
      for (int i = 0; i < 6; i++) {
        float fi = float(i);
        float side = (fi - 2.5) / 2.5;
        vec2 o = vec2(side * 0.62 * max(uAspect, 1.0) * 0.6, 0.62);
        float a = -1.5708 + sin(t * (0.32 + 0.045 * fi) + fi * 1.9) * (0.55 + 0.05 * fi) + side * 0.18 + sin(t * 0.13 + fi) * 0.1;
        float b = beam(lp, o, a, 0.012, 0.075 + 0.01 * fi) * hz;
        vec3 c = (i == 1 || i == 4) ? mix(uC2, vec3(0.35, 0.5, 1.0), 0.55) : (i % 2 == 0 ? uC1 : uC2);
        light += c * b * (1.1 + kick * 0.7);
      }
      // laser fans: thin, crisp, pink
      if (uLow < 0.5) {
        for (int j = 0; j < 2; j++) {
          float fj = float(j);
          vec2 o = vec2((fj - 0.5) * 2.0 * 0.5 * max(uAspect, 1.0) * 0.9, 0.58);
          float base = -1.5708 + (fj - 0.5) * 0.9 + sin(t * (0.7 + fj * 0.23) + fj * 2.0) * 0.55;
          for (int k = 0; k < 5; k++) {
            float fk = float(k) - 2.0;
            light += uC1 * laser(lp, o, base + fk * 0.085) * 0.55 * (0.8 + 0.4 * sin(t * 9.0 + fk));
          }
        }
      }
      col += light * lit * (0.85 + haze * 0.5);
      // light spilling on the floor, towards the crowd
      col += mix(uC1, uC2, 0.5) * exp(-pow((uv.y - 0.1) * 5.0, 2.0)) * 0.22 * lit * (0.8 + kick);
    }

    // ---- crowd (rim-lit by whatever the beams are doing)
    if (uCrowd > 0.002) {
      float rim = 0.0;
      vec3 sil = vec3(0.012, 0.008, 0.03);
      float c0 = crowdLayer(lp * 0.9 + vec2(uPar.x * 0.01, 0.0), 21.0, -0.33, 1.3, t, 0.8);
      float c1 = crowdLayer(lp * 1.0 + vec2(uPar.x * 0.02, 0.0), 14.0, -0.40, 5.7, t * 1.1, 1.15);
      float c2 = crowdLayer(lp * 1.1 + vec2(uPar.x * 0.035, -0.02), 9.0, -0.50, 9.1, t * 0.9, 1.7);
      float cov = max(c0, max(c1, c2));
      vec3 edge = mix(uC1, uC2, noise(vec2(p.x * 2.0, t * 0.2))) * (0.25 + lit * 0.9 + kick * 0.4);
      vec3 body = mix(sil, edge * 0.28, clamp(1.0 - (uv.y * 3.2), 0.0, 1.0) * 0.4);
      col = mix(col, body, cov * uCrowd);
      // a floor-level dark band so the crowd feels deep
      col *= 1.0 - smoothstep(0.17, 0.0, uv.y) * 0.55 * uCrowd;
    }

    // controlled strobe: a white/pink wash, amplitude and cadence come from JS
    col += vec3(1.0, 0.72, 0.9) * uFlash * 0.7;

    // vignette + film grain
    float vg = smoothstep(1.15, 0.25, length((uv - 0.5) * vec2(1.0, 1.1)));
    col *= mix(0.55, 1.0, vg);
    gl_FragColor = vec4(col, 1.0);
  }
`

const blank = () => {
  const t = new DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1)
  t.needsUpdate = true
  return t
}

const PINK = new Color('#e5017e')
const MAGENTA = new Color('#ff2fa8')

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
          uC1: { value: new Color('#e5017e') },
          uC2: { value: new Color('#ff2fa8') },
          uAmb: { value: new Color('#e5017e') },
          uAmbMix: { value: 0 },
          uTime: { value: 0 },
          uAspect: { value: 1 },
          uLights: { value: 1 },
          uFlash: { value: 0 },
          uShow: { value: 1 },
          uPulse: { value: 1 },
          uCrowd: { value: 1 },
          uLow: { value: 0 },
          uPar: { value: new Vector2() },
          uGlow: { value: new Vector2(0.5, 0.45) },
          uVideo: { value: blank() },
          uVideoAspect: { value: 16 / 9 },
          uVideoMix: { value: 0 },
        },
      }),
    [],
  )
  const flags = useMemo(() => ({ video: null as HTMLVideoElement | null, videoReady: false }), [])

  // optional placeholder crowd video, loaded after first paint, muted, inline, looping
  useEffect(() => {
    if (!FEATURES.heroVideo || store.reduced || store.lowPower || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let vt: VideoTexture | null = null
    let v: HTMLVideoElement | null = null
    const id = window.setTimeout(() => {
      v = document.createElement('video')
      v.muted = true
      v.loop = true
      v.playsInline = true
      v.autoplay = true
      v.preload = 'auto'
      v.setAttribute('muted', '')
      v.setAttribute('playsinline', '')
      // PLACEHOLDER: trocar pelo aftermovie oficial (ver PLACEHOLDERS.md)
      ;([['/media/hero.mp4', 'video/mp4'], ['/media/hero.webm', 'video/webm']] as const).forEach(([src, type]) => {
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
    }, 1200)
    return () => {
      window.clearTimeout(id)
      v?.pause()
      v?.removeAttribute('src')
      v?.load()
      vt?.dispose()
    }
  }, [mat, flags])

  const accent = useMemo(() => new Color(), [])
  const accentTarget = useMemo(() => new Color(), [])
  const dark = useMemo(() => new Color('#05030f'), [])

  useFrame((state) => {
    const u = mat.uniforms
    const s = store.s
    const home = store.page === 'home'
    u.uTime.value = state.clock.elapsedTime
    u.uAspect.value = state.size.width / state.size.height
    u.uFlash.value = store.flash
    u.uLights.value = store.lights
    u.uLow.value = store.lowPower || store.mobile ? 1 : 0
    u.uPulse.value = store.reduced ? 0 : 1 + store.kick * 0.5 + store.audio
    u.uPar.value.set(store.smx, store.smy)

    // eased so the room changes colour in ~600 ms instead of cutting
    accentTarget.set(store.accent)
    accent.lerp(accentTarget, 1 - Math.exp(-5.5 * Math.min(0.1, state.clock.getDelta() || 0.016)))
    if (home) {
      colorAt(s, TOP, u.uTop.value)
      colorAt(s, BOT, u.uBot.value)
      colorAt(s, ACC, u.uAcc.value)
      // the show is the hero; a dimmer echo stays on for the agenda and the closing sections
      u.uShow.value = keys(s, [[0, 1], [0.9, 0.55], [1.7, 0.28], [2.4, 0.5], [3.0, 0.12], [4.0, 0.3], [5.0, 0.2]])
      u.uCrowd.value = keys(s, [[0, 1], [0.8, 0.9], [1.4, 0]])
      // the agenda takes the colour of the active night
      u.uAmbMix.value = keys(s, [[1.5, 0], [2.0, store.accentMix], [2.8, store.accentMix], [3.2, 0]])
      u.uC1.value.copy(PINK).lerp(accent, u.uAmbMix.value * 0.55)
      u.uC2.value.copy(MAGENTA).lerp(accent, u.uAmbMix.value * 0.55)
      u.uAmb.value.copy(accent)
      u.uGlow.value.set(0.5 + store.smx * 0.02, keys(s, [[0, 0.3], [2, 0.55], [4, 0.4]]))
      const vm = flags.videoReady ? FEATURES.heroVideoMix * keys(s, [[0, 1], [0.9, 0.6], [1.5, 0]]) : 0
      u.uVideoMix.value = vm
      if (flags.video) {
        const need = s < 1.7
        if (!need && !flags.video.paused) flags.video.pause()
        else if (need && flags.video.paused && flags.videoReady) flags.video.play().catch(() => {})
      }
    } else {
      // event / plain pages: the same room, tinted with the night's colour, softer
      u.uTop.value.lerp(dark, 0.1)
      u.uBot.value.copy(accent).multiplyScalar(store.page === 'event' ? 0.26 : 0.14).lerp(dark, 0.4)
      u.uAcc.value.lerp(accent, 0.1)
      u.uShow.value = store.page === 'event' ? 0.55 : 0.3
      u.uCrowd.value = store.page === 'event' ? 0.0 : 0.0
      u.uAmbMix.value = 0
      u.uC1.value.copy(accent)
      u.uC2.value.copy(accent).lerp(MAGENTA, 0.35)
      u.uAmb.value.copy(accent)
      u.uGlow.value.set(0.5, 0.42)
      u.uVideoMix.value = 0
      if (flags.video && !flags.video.paused) flags.video.pause()
    }
    void smooth
    void clamp
  })

  return (
    <mesh frustumCulled={false} renderOrder={-100}>
      <planeGeometry args={[2, 2]} />
      <primitive object={mat} attach="material" />
    </mesh>
  )
}
