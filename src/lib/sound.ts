/**
 * Efeitos sonoros sintetizados com Web Audio API.
 * Sem arquivos de áudio: cada som é um pequeno arpejo de osciladores.
 * O estado de mute fica no localStorage e o áudio nunca derruba o jogo.
 */

const MUTE_KEY = 'queryquest:muted:v1'

export type SoundName = 'cast' | 'success' | 'error' | 'hit' | 'hurt'

let muted: boolean | null = null
let audioContext: AudioContext | null = null

function getStorage(): Storage | null {
  try {
    if (typeof localStorage === 'undefined') return null
    return localStorage
  } catch {
    return null
  }
}

export function loadMuted(): boolean {
  const storage = getStorage()
  if (!storage) return false
  try {
    return storage.getItem(MUTE_KEY) === 'true'
  } catch {
    return false
  }
}

export function isMuted(): boolean {
  if (muted === null) muted = loadMuted()
  return muted
}

export function setMuted(next: boolean): void {
  muted = next
  const storage = getStorage()
  if (!storage) return
  try {
    storage.setItem(MUTE_KEY, String(next))
  } catch {
    /* storage indisponível: mantém só em memória */
  }
}

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (audioContext) return audioContext
  const Ctor =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  try {
    audioContext = new Ctor()
  } catch {
    return null
  }
  return audioContext
}

interface ToneOptions {
  freq: number
  start: number
  duration: number
  type?: OscillatorType
  gain?: number
  endFreq?: number
}

/** Agenda um tom com envelope suave (ataque e decaimento curtos). */
function scheduleTone(context: AudioContext, now: number, tone: ToneOptions): void {
  const oscillator = context.createOscillator()
  const envelope = context.createGain()
  const start = now + tone.start
  const peak = tone.gain ?? 0.07

  oscillator.type = tone.type ?? 'sine'
  oscillator.frequency.setValueAtTime(tone.freq, start)
  if (tone.endFreq !== undefined) {
    oscillator.frequency.exponentialRampToValueAtTime(tone.endFreq, start + tone.duration)
  }

  // exponentialRamp não aceita 0, então partimos de um valor mínimo audível.
  envelope.gain.setValueAtTime(0.0001, start)
  envelope.gain.exponentialRampToValueAtTime(peak, start + 0.012)
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + tone.duration)

  oscillator.connect(envelope).connect(context.destination)
  oscillator.start(start)
  oscillator.stop(start + tone.duration + 0.02)
}

function playCast(context: AudioContext, now: number): void {
  const notes = [392, 523.25, 659.25]
  notes.forEach((freq, i) => {
    scheduleTone(context, now, {
      freq,
      start: i * 0.055,
      duration: 0.16,
      type: 'triangle',
      gain: 0.06,
    })
  })
}

function playSuccess(context: AudioContext, now: number): void {
  const notes = [523.25, 659.25, 783.99, 1046.5]
  notes.forEach((freq, i) => {
    scheduleTone(context, now, {
      freq,
      start: i * 0.07,
      duration: 0.22,
      type: 'sine',
      gain: 0.075,
    })
  })
  scheduleTone(context, now, {
    freq: 1046.5,
    start: 0.26,
    duration: 0.3,
    type: 'sine',
    gain: 0.035,
  })
}

function playError(context: AudioContext, now: number): void {
  scheduleTone(context, now, {
    freq: 220,
    endFreq: 110,
    start: 0,
    duration: 0.28,
    type: 'sawtooth',
    gain: 0.05,
  })
  scheduleTone(context, now, {
    freq: 164.81,
    endFreq: 82.41,
    start: 0.02,
    duration: 0.3,
    type: 'square',
    gain: 0.03,
  })
}

function playHit(context: AudioContext, now: number): void {
  scheduleTone(context, now, {
    freq: 320,
    endFreq: 90,
    start: 0,
    duration: 0.09,
    type: 'square',
    gain: 0.08,
  })
  scheduleTone(context, now, {
    freq: 180,
    endFreq: 70,
    start: 0.01,
    duration: 0.12,
    type: 'triangle',
    gain: 0.05,
  })
}

function playHurt(context: AudioContext, now: number): void {
  scheduleTone(context, now, {
    freq: 196,
    endFreq: 65,
    start: 0,
    duration: 0.34,
    type: 'sawtooth',
    gain: 0.06,
  })
  scheduleTone(context, now, {
    freq: 110,
    endFreq: 48,
    start: 0.03,
    duration: 0.38,
    type: 'sine',
    gain: 0.045,
  })
}

/** Toca um som. Silencioso quando mutado ou sem suporte a áudio. */
export function playSound(name: SoundName): void {
  if (isMuted()) return
  const context = getContext()
  if (!context) return
  if (context.state === 'suspended') {
    void context.resume()
  }
  try {
    const now = context.currentTime
    if (name === 'cast') playCast(context, now)
    else if (name === 'success') playSuccess(context, now)
    else if (name === 'hit') playHit(context, now)
    else if (name === 'hurt') playHurt(context, now)
    else playError(context, now)
  } catch {
    /* áudio é opcional: nunca interrompe a jogabilidade */
  }
}
