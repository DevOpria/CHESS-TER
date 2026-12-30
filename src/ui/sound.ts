let ctx: AudioContext | null = null;
let enabled = true;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') {
    void ctx.resume();
  }
  return ctx;
}

export function setSoundEnabled(value: boolean): void {
  enabled = value;
}

export function isSoundEnabled(): boolean {
  return enabled;
}

function blip(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.15,
  delay = 0
): void {
  const ac = getCtx();
  if (!ac || !enabled) return;
  const now = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function noiseBurst(duration = 0.08, gainPeak = 0.12): void {
  const ac = getCtx();
  if (!ac || !enabled) return;
  const now = ac.currentTime;
  const bufferSize = Math.floor(ac.sampleRate * duration);
  const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(gainPeak, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  src.connect(gain);
  gain.connect(ac.destination);
  src.start(now);
}

export type SoundType =
  | 'move'
  | 'capture'
  | 'castle'
  | 'check'
  | 'gameover'
  | 'card'
  | 'kazakhStep'
  | 'undo'
  | 'redo'
  | 'newgame'
  | 'select';

export function playSound(type: SoundType): void {
  switch (type) {
    case 'move':
      blip(420, 0.06, 'triangle', 0.12);
      noiseBurst(0.03, 0.05);
      break;
    case 'capture':
      blip(260, 0.09, 'sawtooth', 0.16);
      noiseBurst(0.06, 0.1);
      break;
    case 'castle':
      blip(380, 0.05, 'triangle', 0.12, 0);
      blip(480, 0.05, 'triangle', 0.12, 0.08);
      break;
    case 'check':
      blip(880, 0.12, 'square', 0.1);
      blip(1320, 0.08, 'square', 0.08, 0.06);
      break;
    case 'gameover':
      blip(523.25, 0.16, 'sine', 0.14, 0);
      blip(659.25, 0.16, 'sine', 0.14, 0.14);
      blip(783.99, 0.22, 'sine', 0.16, 0.28);
      break;
    case 'card':
      blip(520, 0.08, 'sine', 0.1);
      blip(780, 0.12, 'sine', 0.1, 0.07);
      break;
    case 'kazakhStep':
      blip(300, 0.04, 'triangle', 0.09);
      noiseBurst(0.02, 0.04);
      break;
    case 'undo':
      blip(340, 0.06, 'sine', 0.1);
      break;
    case 'redo':
      blip(460, 0.06, 'sine', 0.1);
      break;
    case 'newgame':
      blip(440, 0.08, 'sine', 0.1, 0);
      blip(554.37, 0.1, 'sine', 0.1, 0.08);
      break;
    case 'select':
      blip(620, 0.03, 'sine', 0.05);
      break;
  }
}