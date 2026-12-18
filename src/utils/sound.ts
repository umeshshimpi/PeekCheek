import type { SurpriseSound } from '../data/surprises'

type ToneShape = 'sine' | 'square' | 'triangle' | 'sawtooth'

let audioCtx: AudioContext | null = null
let unlocked = false
let muted = false
let musicEnabled = true
let musicPlaying = false
let musicGain: GainNode | null = null
let musicTimer: number | null = null
let nextBarTime = 0

type MusicStep = { note: number; beats: number }
type MusicPhrase = { melody: MusicStep[]; bass: number[] }

const C3 = 130.81
const D3 = 146.83
const E3 = 164.81
const F3 = 174.61
const G3 = 196.0
const A3 = 220.0
const C4 = 261.63
const D4 = 293.66
const E4 = 329.63
const F4 = 349.23
const G4 = 392.0
const A4 = 440.0
const B4 = 493.88
const C5 = 523.25
const D5 = 587.33
const E5 = 659.25
const F5 = 698.46
const G5 = 783.99
const A5 = 880.0
const B5 = 987.77
const C6 = 1046.5

/**
 * Original multi-phrase kids tune (~50s before loop).
 * Form: A A' B C bridge → A'' tag → quiet rest.
 */
const MUSIC_PHRASES: MusicPhrase[] = [
  // A — peek peek
  {
    melody: [
      { note: C5, beats: 0.5 },
      { note: E5, beats: 0.5 },
      { note: G5, beats: 0.75 },
      { note: E5, beats: 0.25 },
      { note: D5, beats: 0.5 },
      { note: F5, beats: 0.5 },
      { note: A5, beats: 0.75 },
      { note: F5, beats: 0.25 },
      { note: E5, beats: 0.5 },
      { note: G5, beats: 0.5 },
      { note: C6, beats: 1 },
      { note: B5, beats: 0.5 },
      { note: G5, beats: 0.5 },
      { note: E5, beats: 0.5 },
      { note: C5, beats: 1.5 },
    ],
    bass: [C3, F3, G3, C3],
  },
  // A' — answer higher
  {
    melody: [
      { note: E5, beats: 0.5 },
      { note: G5, beats: 0.5 },
      { note: A5, beats: 0.5 },
      { note: G5, beats: 0.5 },
      { note: F5, beats: 0.5 },
      { note: A5, beats: 0.5 },
      { note: C6, beats: 0.75 },
      { note: A5, beats: 0.25 },
      { note: G5, beats: 0.5 },
      { note: E5, beats: 0.5 },
      { note: D5, beats: 0.5 },
      { note: E5, beats: 0.5 },
      { note: F5, beats: 0.5 },
      { note: D5, beats: 0.5 },
      { note: C5, beats: 2 },
    ],
    bass: [C3, A3, F3, G3],
  },
  // B — hide-and-seek wander
  {
    melody: [
      { note: G4, beats: 0.5 },
      { note: A4, beats: 0.5 },
      { note: B4, beats: 0.5 },
      { note: C5, beats: 0.5 },
      { note: D5, beats: 0.75 },
      { note: E5, beats: 0.25 },
      { note: F5, beats: 0.5 },
      { note: E5, beats: 0.5 },
      { note: D5, beats: 0.5 },
      { note: B4, beats: 0.5 },
      { note: G4, beats: 1 },
      { note: A4, beats: 0.5 },
      { note: B4, beats: 0.5 },
      { note: C5, beats: 0.5 },
      { note: D5, beats: 0.5 },
      { note: E5, beats: 2 },
    ],
    bass: [G3, E3, D3, G3],
  },
  // C — soft call & response
  {
    melody: [
      { note: C5, beats: 1 },
      { note: 0, beats: 0.5 },
      { note: E5, beats: 0.5 },
      { note: G5, beats: 1 },
      { note: 0, beats: 0.5 },
      { note: E5, beats: 0.5 },
      { note: F5, beats: 0.5 },
      { note: A5, beats: 0.5 },
      { note: G5, beats: 0.5 },
      { note: F5, beats: 0.5 },
      { note: E5, beats: 0.5 },
      { note: D5, beats: 0.5 },
      { note: C5, beats: 0.5 },
      { note: D5, beats: 0.5 },
      { note: E5, beats: 2 },
    ],
    bass: [C3, C3, F3, G3],
  },
  // Bridge — tiny bounce climb
  {
    melody: [
      { note: C4, beats: 0.25 },
      { note: E4, beats: 0.25 },
      { note: G4, beats: 0.25 },
      { note: C5, beats: 0.25 },
      { note: E5, beats: 0.5 },
      { note: 0, beats: 0.5 },
      { note: D4, beats: 0.25 },
      { note: F4, beats: 0.25 },
      { note: A4, beats: 0.25 },
      { note: D5, beats: 0.25 },
      { note: F5, beats: 0.5 },
      { note: 0, beats: 0.5 },
      { note: E4, beats: 0.25 },
      { note: G4, beats: 0.25 },
      { note: B4, beats: 0.25 },
      { note: E5, beats: 0.25 },
      { note: G5, beats: 0.5 },
      { note: 0, beats: 0.5 },
      { note: F5, beats: 0.5 },
      { note: E5, beats: 0.5 },
      { note: D5, beats: 0.5 },
      { note: B4, beats: 0.5 },
      { note: C5, beats: 2 },
    ],
    bass: [C3, D3, E3, G3],
  },
  // A'' — homecoming with tag
  {
    melody: [
      { note: C5, beats: 0.5 },
      { note: E5, beats: 0.5 },
      { note: G5, beats: 0.5 },
      { note: E5, beats: 0.5 },
      { note: A5, beats: 0.5 },
      { note: G5, beats: 0.5 },
      { note: F5, beats: 0.5 },
      { note: D5, beats: 0.5 },
      { note: E5, beats: 0.5 },
      { note: C5, beats: 0.5 },
      { note: D5, beats: 0.5 },
      { note: E5, beats: 0.5 },
      { note: G5, beats: 0.75 },
      { note: A5, beats: 0.25 },
      { note: G5, beats: 0.5 },
      { note: E5, beats: 0.5 },
      { note: C5, beats: 1 },
      { note: G4, beats: 0.5 },
      { note: C5, beats: 1.5 },
    ],
    bass: [C3, F3, G3, C3, F3, G3],
  },
  // Quiet rest before looping
  {
    melody: [
      { note: E5, beats: 1 },
      { note: D5, beats: 1 },
      { note: C5, beats: 2 },
      { note: 0, beats: 4 },
    ],
    bass: [C3, G3, C3],
  },
]

const BEAT = 0.3
const MUSIC_VOLUME = 0.045
let phraseIndex = 0

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    audioCtx = new Ctx()
  }
  return audioCtx
}

function getMusicGain(ctx: AudioContext): GainNode {
  if (!musicGain) {
    musicGain = ctx.createGain()
    musicGain.gain.value = muted || !musicEnabled ? 0 : MUSIC_VOLUME
    musicGain.connect(ctx.destination)
  }
  return musicGain
}

function applyMusicVolume() {
  const ctx = getCtx()
  if (!ctx || !musicGain) return
  const target = muted || !musicEnabled ? 0 : MUSIC_VOLUME
  musicGain.gain.cancelScheduledValues(ctx.currentTime)
  musicGain.gain.setTargetAtTime(target, ctx.currentTime, 0.08)
}

export function setMuted(value: boolean) {
  muted = value
  applyMusicVolume()
}

export function isMuted() {
  return muted
}

export async function unlockAudio(): Promise<void> {
  const ctx = getCtx()
  if (!ctx) return
  if (ctx.state === 'suspended') {
    try {
      await ctx.resume()
    } catch {
      /* ignore */
    }
  }
  if (!unlocked) {
    const buffer = ctx.createBuffer(1, 1, 22050)
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.connect(ctx.destination)
    source.start(0)
    unlocked = true
  }
}

function scheduleMusicNote(
  ctx: AudioContext,
  dest: GainNode,
  frequency: number,
  start: number,
  duration: number,
  type: ToneShape,
  peak: number,
) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(frequency, start)
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  osc.connect(gain)
  gain.connect(dest)
  osc.start(start)
  osc.stop(start + duration + 0.03)
}

function phraseDuration(phrase: MusicPhrase) {
  return phrase.melody.reduce((sum, s) => sum + s.beats, 0) * BEAT
}

function schedulePhrase(ctx: AudioContext, phrase: MusicPhrase, startAt: number) {
  const dest = getMusicGain(ctx)
  let t = startAt

  phrase.melody.forEach((step) => {
    const dur = step.beats * BEAT * 0.9
    if (step.note > 0) {
      scheduleMusicNote(ctx, dest, step.note, t, dur, 'triangle', 0.55)
      if (step.beats >= 0.75) {
        scheduleMusicNote(ctx, dest, step.note * 2, t + 0.04, dur * 0.55, 'sine', 0.16)
      }
    }
    t += step.beats * BEAT
  })

  const phraseLen = phraseDuration(phrase)
  const bassStep = phraseLen / Math.max(phrase.bass.length, 1)
  phrase.bass.forEach((freq, i) => {
    const start = startAt + i * bassStep
    scheduleMusicNote(ctx, dest, freq, start, Math.min(bassStep * 0.85, BEAT * 1.6), 'sine', 0.32)
    scheduleMusicNote(ctx, dest, freq * 2, start + bassStep * 0.45, BEAT * 0.3, 'triangle', 0.16)
  })
}

function musicTick() {
  if (!musicPlaying) return
  const ctx = getCtx()
  if (!ctx) return

  const lookAhead = 1.2

  while (nextBarTime < ctx.currentTime + lookAhead) {
    const phrase = MUSIC_PHRASES[phraseIndex % MUSIC_PHRASES.length]
    schedulePhrase(ctx, phrase, nextBarTime)
    nextBarTime += phraseDuration(phrase)
    phraseIndex += 1
  }

  musicTimer = window.setTimeout(musicTick, 220)
}

export function startMusic() {
  if (musicPlaying) return
  const ctx = getCtx()
  if (!ctx) return
  musicPlaying = true
  phraseIndex = 0
  getMusicGain(ctx)
  applyMusicVolume()
  nextBarTime = ctx.currentTime + 0.12
  musicTick()
}

export function stopMusic() {
  musicPlaying = false
  if (musicTimer != null) {
    window.clearTimeout(musicTimer)
    musicTimer = null
  }
}

export async function startMusicOnUnlock(): Promise<void> {
  await unlockAudio()
  startMusic()
}

export function installAudioUnlock() {
  const handler = () => {
    void startMusicOnUnlock()
    window.removeEventListener('pointerdown', handler)
    window.removeEventListener('touchstart', handler)
  }
  window.addEventListener('pointerdown', handler, { once: true, passive: true })
  window.addEventListener('touchstart', handler, { once: true, passive: true })
}

function playTone(
  frequency: number,
  duration: number,
  type: ToneShape = 'sine',
  options: { gain?: number; slideTo?: number; delay?: number } = {},
) {
  if (muted) return
  const ctx = getCtx()
  if (!ctx) return
  void unlockAudio()

  const start = ctx.currentTime + (options.delay ?? 0)
  const gain = ctx.createGain()
  const osc = ctx.createOscillator()
  osc.type = type
  osc.frequency.setValueAtTime(frequency, start)
  if (options.slideTo != null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, options.slideTo), start + duration)
  }
  const peak = options.gain ?? 0.18
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(start)
  osc.stop(start + duration + 0.02)
}

function playNoise(duration: number, gainLevel = 0.08) {
  if (muted) return
  const ctx = getCtx()
  if (!ctx) return
  void unlockAudio()

  const length = Math.floor(ctx.sampleRate * duration)
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / length)
  }
  const source = ctx.createBufferSource()
  source.buffer = buffer
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 900
  const gain = ctx.createGain()
  gain.gain.value = gainLevel
  source.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)
  source.start()
}

function playClap(delay = 0, intensity = 1) {
  if (muted) return
  const ctx = getCtx()
  if (!ctx) return
  void unlockAudio()

  const start = ctx.currentTime + delay
  // Dual burst = two hands meeting (brighter slap)
  ;[0, 0.012].forEach((offset, hand) => {
    const length = Math.floor(ctx.sampleRate * 0.09)
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length * 0.08))
    }
    const source = ctx.createBufferSource()
    source.buffer = buffer
    const filter = ctx.createBiquadFilter()
    filter.type = hand === 0 ? 'highpass' : 'bandpass'
    filter.frequency.value = hand === 0 ? 900 : 1800 + Math.random() * 1200
    filter.Q.value = 0.7
    const gain = ctx.createGain()
    const peak = (hand === 0 ? 0.38 : 0.28) * intensity
    const t = start + offset
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(peak, t + 0.004)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09)
    source.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    source.start(t)
    source.stop(t + 0.11)
  })
}

function playApplause(duration = 1.1) {
  // Dense overlapping claps — clear “audience clap” feel
  const hits = Math.floor(duration / 0.055)
  for (let i = 0; i < hits; i++) {
    const jitter = Math.random() * 0.03
    const intensity = 0.75 + Math.random() * 0.45
    playClap(i * 0.055 + jitter, intensity)
  }
  // A few louder accent claps up front
  ;[0, 0.09, 0.18, 0.3].forEach((d, i) => playClap(d, 1.35 - i * 0.1))
}

function playCheerWhoops() {
  // Bright rising “Yaaay!” synth (energetic even without speech)
  playTone(523, 0.12, 'triangle', { gain: 0.16 })
  playTone(659, 0.12, 'triangle', { gain: 0.16, delay: 0.08 })
  playTone(784, 0.14, 'triangle', { gain: 0.18, delay: 0.16 })
  playTone(1046, 0.28, 'triangle', { gain: 0.2, delay: 0.26, slideTo: 1244 })
  ;[
    { f: 680, d: 0.05, g: 0.12 },
    { f: 820, d: 0.12, g: 0.14 },
    { f: 980, d: 0.2, g: 0.12 },
    { f: 740, d: 0.32, g: 0.1 },
    { f: 1100, d: 0.4, g: 0.1 },
  ].forEach(({ f, d, g }) => {
    playTone(f, 0.4, 'sine', { gain: g, slideTo: f * 1.35, delay: d })
  })
  playApplause(1.15)
}

export const sound = {
  tap() {
    playTone(520, 0.08, 'triangle', { gain: 0.12 })
  },
  flap() {
    playTone(280, 0.12, 'square', { gain: 0.1, slideTo: 180 })
    playNoise(0.1, 0.05)
  },
  boing() {
    playTone(180, 0.25, 'sine', { gain: 0.16, slideTo: 420 })
  },
  rustle() {
    playNoise(0.22, 0.07)
  },
  giggle() {
    playTone(640, 0.1, 'sine', { gain: 0.12 })
    playTone(760, 0.1, 'sine', { gain: 0.1, delay: 0.08 })
    playTone(880, 0.12, 'sine', { gain: 0.08, delay: 0.16 })
  },
  found() {
    playTone(523, 0.12, 'triangle', { gain: 0.14 })
    playTone(659, 0.12, 'triangle', { gain: 0.14, delay: 0.1 })
    playTone(784, 0.18, 'triangle', { gain: 0.14, delay: 0.2 })
  },
  /** Bright fanfare + applause claps */
  foundCheer() {
    playCheerWhoops()
  },
  /** Bigger cheer for 3rd find milestone */
  milestoneCheer() {
    playTone(523, 0.12, 'triangle', { gain: 0.16 })
    playTone(659, 0.12, 'triangle', { gain: 0.16, delay: 0.07 })
    playTone(784, 0.12, 'triangle', { gain: 0.18, delay: 0.14 })
    playTone(1046, 0.22, 'triangle', { gain: 0.2, delay: 0.22 })
    playTone(1318, 0.28, 'triangle', { gain: 0.16, delay: 0.32 })
    playApplause(1.35)
  },
  celebrate() {
    playTone(523, 0.14, 'triangle', { gain: 0.18 })
    playTone(659, 0.14, 'triangle', { gain: 0.18, delay: 0.08 })
    playTone(784, 0.14, 'triangle', { gain: 0.18, delay: 0.16 })
    playTone(1046, 0.28, 'triangle', { gain: 0.2, delay: 0.24 })
    playTone(1318, 0.32, 'triangle', { gain: 0.18, delay: 0.36 })
    playApplause(1.8)
  },
  hint() {
    playTone(440, 0.15, 'sine', { gain: 0.12, slideTo: 660 })
  },
  /** Hidden animal pokes out: soft "peek-a-boo" two-note call */
  peek() {
    playTone(620, 0.12, 'sine', { gain: 0.09, slideTo: 820 })
    playTone(880, 0.16, 'sine', { gain: 0.08, delay: 0.16, slideTo: 700 })
  },
  surprise(kind: SurpriseSound) {
    switch (kind) {
      case 'whistle':
        playTone(380, 0.55, 'sine', { gain: 0.1, slideTo: 1300 })
        break
      case 'flutter':
        for (let i = 0; i < 9; i++) {
          playTone(i % 2 ? 1500 : 1180, 0.05, 'sine', { gain: 0.05, delay: i * 0.05 })
        }
        break
      case 'chime':
        ;[1046, 1318, 1568, 2093].forEach((f, i) =>
          playTone(f, 0.3, 'sine', { gain: 0.07, delay: i * 0.07 }),
        )
        break
      case 'jingle':
        ;[784, 880, 988, 1175, 988].forEach((f, i) =>
          playTone(f, 0.14, 'triangle', { gain: 0.09, delay: i * 0.11 }),
        )
        break
      case 'rainbow':
        ;[523, 587, 659, 784, 880, 1046, 1175, 1318].forEach((f, i) =>
          playTone(f, 0.18, 'sine', { gain: 0.07, delay: i * 0.05 }),
        )
        break
      case 'bounce':
        ;[0, 0.3, 0.52, 0.68].forEach((d, i) =>
          playTone(200, 0.16, 'sine', { gain: 0.15 - i * 0.03, slideTo: 430, delay: d }),
        )
        break
      case 'achoo':
        playTone(330, 0.35, 'triangle', { gain: 0.07, slideTo: 560 })
        window.setTimeout(() => {
          playNoise(0.28, 0.16)
          playTone(700, 0.12, 'square', { gain: 0.05, slideTo: 260 })
        }, 380)
        break
      case 'bubbles':
        for (let i = 0; i < 6; i++) {
          playTone(380 + Math.random() * 200, 0.08, 'sine', {
            gain: 0.08,
            slideTo: 1000 + Math.random() * 400,
            delay: i * 0.09 + Math.random() * 0.04,
          })
        }
        break
      case 'pop':
        playNoise(0.05, 0.12)
        playTone(900, 0.14, 'sine', { gain: 0.12, slideTo: 1600 })
        break
    }
  },
  lock() {
    playTone(220, 0.15, 'square', { gain: 0.08 })
  },
  success() {
    playTone(600, 0.1, 'sine', { gain: 0.12 })
    playTone(900, 0.15, 'sine', { gain: 0.12, delay: 0.1 })
  },
  animal(cue: string) {
    switch (cue) {
      case 'squeak':
        playTone(900, 0.1, 'sine', { gain: 0.12, slideTo: 1200 })
        break
      case 'bark':
        playTone(180, 0.08, 'sawtooth', { gain: 0.1 })
        playTone(140, 0.1, 'sawtooth', { gain: 0.1, delay: 0.1 })
        break
      case 'meow':
        playTone(500, 0.2, 'triangle', { gain: 0.12, slideTo: 700 })
        break
      case 'quack':
        playTone(280, 0.12, 'square', { gain: 0.1, slideTo: 200 })
        break
      case 'roar':
        playTone(120, 0.25, 'sawtooth', { gain: 0.1, slideTo: 90 })
        break
      case 'hop':
        playTone(420, 0.1, 'sine', { gain: 0.12, slideTo: 560 })
        break
      case 'ribbit':
        playTone(200, 0.15, 'square', { gain: 0.1, slideTo: 160 })
        break
      default:
        playTone(360, 0.12, 'triangle', { gain: 0.12 })
    }
  },
}
