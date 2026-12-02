let audioCtx: AudioContext | null = null;
let globalMuted = false;

export function setGlobalSoundMuted(muted: boolean) {
  globalMuted = muted;
}

export function isGlobalSoundMuted(): boolean {
  return globalMuted;
}

function getCtx(): AudioContext | null {
  if (globalMuted || typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(
  frequency: number,
  durationSec = 0.08,
  type: OscillatorType = 'sine',
  volume = 0.08
) {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationSec);
  } catch {
    // Ignore audio context restrictions
  }
}

export function playMoveTick() {
  playTone(340, 0.045, 'triangle', 0.05);
}

export function playScoreChime() {
  playTone(523.25, 0.07, 'sine', 0.07);
  setTimeout(() => playTone(659.25, 0.09, 'sine', 0.07), 55);
}

export function playWinFanfare() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => {
    setTimeout(() => playTone(n, 0.14, 'triangle', 0.08), idx * 90);
  });
}

export function playGameOverSound() {
  playTone(260, 0.12, 'sawtooth', 0.05);
  setTimeout(() => playTone(185, 0.2, 'sawtooth', 0.05), 110);
}
