import { store } from './store'

/**
 * Tiny procedural house loop (Web Audio, no assets, no licensing issues).
 * Drives `store.kick` / `store.audio` so the 3D scene pulses with the beat.
 */
let ctx: AudioContext | null = null
let master: GainNode
let analyser: AnalyserNode
let noise: AudioBuffer
let timer = 0
let nextTime = 0
let step = 0
let running = false
const kickQueue: number[] = []
const freqData = new Uint8Array(32)

const BPM = 122
const STEP = 60 / BPM / 4
const BASS = [55, 55, 65.41, 49, 55, 55, 73.42, 49]
const PADS = [
  [220, 261.63, 329.63],
  [174.61, 220, 261.63],
  [196, 246.94, 293.66],
  [164.81, 196, 246.94],
]

const makeNoise = (c: AudioContext) => {
  const b = c.createBuffer(1, c.sampleRate, c.sampleRate)
  const d = b.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return b
}

const kick = (t: number) => {
  const c = ctx!
  const o = c.createOscillator()
  const g = c.createGain()
  o.frequency.setValueAtTime(160, t)
  o.frequency.exponentialRampToValueAtTime(42, t + 0.14)
  g.gain.setValueAtTime(1, t)
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.42)
  o.connect(g).connect(master)
  o.start(t)
  o.stop(t + 0.45)
  kickQueue.push(t)
}

const hat = (t: number, open: boolean) => {
  const c = ctx!
  const s = c.createBufferSource()
  s.buffer = noise
  const f = c.createBiquadFilter()
  f.type = 'highpass'
  f.frequency.value = 7500
  const g = c.createGain()
  const len = open ? 0.16 : 0.04
  g.gain.setValueAtTime(open ? 0.13 : 0.07, t)
  g.gain.exponentialRampToValueAtTime(0.001, t + len)
  s.connect(f).connect(g).connect(master)
  s.start(t)
  s.stop(t + len + 0.02)
}

const clap = (t: number) => {
  const c = ctx!
  ;[0, 0.012, 0.024].forEach((d, i) => {
    const s = c.createBufferSource()
    s.buffer = noise
    const f = c.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = 1500
    f.Q.value = 0.9
    const g = c.createGain()
    g.gain.setValueAtTime(0.28, t + d)
    g.gain.exponentialRampToValueAtTime(0.001, t + d + (i === 2 ? 0.18 : 0.03))
    s.connect(f).connect(g).connect(master)
    s.start(t + d)
    s.stop(t + d + 0.22)
  })
}

const bass = (t: number, freq: number) => {
  const c = ctx!
  const o = c.createOscillator()
  o.type = 'sawtooth'
  o.frequency.value = freq
  const f = c.createBiquadFilter()
  f.type = 'lowpass'
  f.Q.value = 6
  f.frequency.setValueAtTime(900, t)
  f.frequency.exponentialRampToValueAtTime(140, t + 0.2)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.34, t + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, t + STEP * 1.6)
  o.connect(f).connect(g).connect(master)
  o.start(t)
  o.stop(t + STEP * 1.7)
}

const pad = (t: number, chord: number[]) => {
  const c = ctx!
  const dur = STEP * 32
  chord.forEach((fr, i) => {
    const o = c.createOscillator()
    o.type = 'sawtooth'
    o.frequency.value = fr
    o.detune.value = (i - 1) * 9
    const f = c.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.setValueAtTime(300, t)
    f.frequency.linearRampToValueAtTime(1400, t + dur * 0.6)
    f.frequency.linearRampToValueAtTime(300, t + dur)
    const g = c.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(0.045, t + dur * 0.4)
    g.gain.linearRampToValueAtTime(0.0001, t + dur)
    o.connect(f).connect(g).connect(master)
    o.start(t)
    o.stop(t + dur + 0.1)
  })
}

const schedule = () => {
  if (!ctx) return
  while (nextTime < ctx.currentTime + 0.14) {
    const i = step % 16
    const bar = Math.floor(step / 16)
    if (i % 4 === 0) kick(nextTime)
    if (i === 4 || i === 12) clap(nextTime)
    if (i % 4 === 2) hat(nextTime, true)
    else if (i % 2 === 1) hat(nextTime, false)
    if (i % 4 === 2) bass(nextTime, BASS[(bar * 4 + (i >> 2)) % BASS.length])
    if (step % 32 === 0) pad(nextTime, PADS[(step / 32) % PADS.length])
    nextTime += STEP
    step++
  }
}

export const startAudio = async () => {
  if (!ctx) {
    ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
    master = ctx.createGain()
    master.gain.value = 0
    analyser = ctx.createAnalyser()
    analyser.fftSize = 64
    master.connect(analyser)
    analyser.connect(ctx.destination)
    noise = makeNoise(ctx)
  }
  await ctx.resume()
  if (running) return
  running = true
  store.soundOn = true
  nextTime = ctx.currentTime + 0.08
  step = 0
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.setTargetAtTime(0.7, ctx.currentTime, 0.4)
  timer = window.setInterval(schedule, 25)
}

export const stopAudio = () => {
  if (!ctx || !running) return
  running = false
  store.soundOn = false
  window.clearInterval(timer)
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.setTargetAtTime(0, ctx.currentTime, 0.12)
  window.setTimeout(() => !running && ctx?.suspend(), 600)
}

export const toggleAudio = () => (running ? stopAudio() : startAudio())

/** Call once per frame. */
export const tickAudio = () => {
  store.kick *= 0.9
  if (!ctx || !running) {
    store.audio *= 0.92
    return
  }
  while (kickQueue.length && kickQueue[0] <= ctx.currentTime) {
    kickQueue.shift()
    store.kick = 1
  }
  analyser.getByteFrequencyData(freqData)
  let sum = 0
  for (let i = 0; i < 4; i++) sum += freqData[i]
  const lvl = sum / 4 / 255
  store.audio += (lvl - store.audio) * 0.35
}
