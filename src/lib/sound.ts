let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  delay = 0
): void {
  const ctx = getContext();
  if (!ctx) return;

  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export const soundFx = {
  correct(enabled: boolean): void {
    if (!enabled) return;
    playTone(587.33, 0.14, 'triangle', 0.08, 0); // D5
    playTone(880.0, 0.22, 'triangle', 0.09, 0.08); // A5
  },
  wrong(enabled: boolean): void {
    if (!enabled) return;
    playTone(233.08, 0.18, 'sine', 0.08, 0); // Bb3
    playTone(196.0, 0.26, 'sine', 0.07, 0.09); // G3
  },
  flip(enabled: boolean): void {
    if (!enabled) return;
    playTone(460, 0.06, 'sine', 0.035, 0);
  },
  match(enabled: boolean): void {
    if (!enabled) return;
    playTone(523.25, 0.12, 'triangle', 0.07, 0); // C5
    playTone(659.25, 0.14, 'triangle', 0.07, 0.06); // E5
    playTone(783.99, 0.2, 'triangle', 0.07, 0.12); // G5
  },
  victory(enabled: boolean): void {
    if (!enabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      playTone(n, 0.24, 'triangle', 0.075, i * 0.085);
    });
  },
};
