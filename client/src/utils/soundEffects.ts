// Web Audio API sound effects synthesizer for HeritagePlay mini-games.
// Zero external audio files required; works instantaneously on user interaction.

let audioCtx: AudioContext | null = null

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    audioCtx = new Ctor()
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

let muted = false
export function isSoundMuted(): boolean {
  return muted
}
export function setSoundMuted(next: boolean): void {
  muted = next
}

function playTone(
  freqStart: number,
  freqEnd: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.16,
  delay = 0
) {
  if (muted) return
  const ctx = getCtx()
  if (!ctx) return

  const now = ctx.currentTime + delay
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.type = type
  osc.frequency.setValueAtTime(freqStart, now)
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration)
  }

  gain.gain.setValueAtTime(0.001, now)
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + duration + 0.02)
}

/** Soft stone/wood click for tiles, rings, and nodes */
export function playClickSound() {
  playTone(520, 320, 0.07, 'triangle', 0.12)
}

/** Stone gear rotation sound (Dholavira tiles, Nalanda rings, Konark mirrors) */
export function playRotateSound() {
  playTone(380, 540, 0.09, 'triangle', 0.14)
}

/** Gentle water/sail movement sound (Chola sailing grid) */
export function playMoveSound() {
  playTone(260, 390, 0.1, 'sine', 0.11)
}

/** Spice / point pickup chime */
export function playPickupSound() {
  playTone(587.33, 587.33, 0.09, 'sine', 0.14, 0)
  playTone(880, 880, 0.16, 'sine', 0.15, 0.07)
}

/** Authentic synthesized Bihu Dhol drum hits (0: Dagga Bass, 1: Thapi Treble, 2: Rim Snap, 3: Open Slap) */
export function playDrumSound(padId: number) {
  switch (padId) {
    case 0: // Dagga Bass
      playTone(115, 52, 0.24, 'sine', 0.28)
      break
    case 1: // Thapi Treble
      playTone(290, 155, 0.16, 'triangle', 0.22)
      break
    case 2: // Rim Snap
      playTone(620, 240, 0.09, 'square', 0.1)
      break
    default: // Open Slap
      playTone(220, 120, 0.18, 'triangle', 0.2)
      break
  }
}

/** Error / whirlpool / wrong beat thud */
export function playErrorSound() {
  playTone(180, 90, 0.22, 'sawtooth', 0.12)
  playTone(130, 70, 0.24, 'sawtooth', 0.1, 0.1)
}

/** Indian pentatonic ascending victory chime */
export function playVictorySound() {
  const notes = [523.25, 659.25, 783.99, 1046.5] // C5, E5, G5, C6
  notes.forEach((n, i) => {
    playTone(n, n, 0.28, 'triangle', 0.16, i * 0.09)
  })
}
