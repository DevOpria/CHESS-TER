let ctx: AudioContext | null = null;
let enabled = true;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function setSoundEnabled(value: boolean): void {
  enabled = value;
}

export function isSoundEnabled(): boolean {
  return enabled;
}

function tone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  delay = 0,
  attack = 0.015
): void {
  const ac = getCtx();
  if (!ac || !enabled) return;
  const now = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export type SoundType =
  | 'move'
  | 'capture'
  | 'castle'
  | 'check'
  | 'gameover'
  | 'card'
  | 'debut'
  | 'kazakhStep'
  | 'undo'
  | 'redo'
  | 'newgame'
  | 'select'
  | 'catacombHarvest'
  | 'catacombShift'
  | 'modifier';

export function playSound(type: SoundType): void {
  switch (type) {
    case 'move':
      tone(220, 0.09, 'sine', 0.08);
      tone(330, 0.07, 'sine', 0.05, 0.015);
      break;
    case 'capture':
      tone(160, 0.14, 'triangle', 0.11);
      tone(120, 0.12, 'sine', 0.07, 0.03);
      break;
    case 'castle':
      tone(260, 0.08, 'sine', 0.08, 0);
      tone(340, 0.08, 'sine', 0.08, 0.1);
      break;
    case 'check':
      tone(520, 0.14, 'sine', 0.08);
      tone(660, 0.12, 'sine', 0.06, 0.08);
      break;
    case 'gameover':
      tone(392, 0.18, 'sine', 0.08, 0);
      tone(494, 0.18, 'sine', 0.08, 0.16);
      tone(587, 0.26, 'sine', 0.09, 0.32);
      break;
    case 'card':
      tone(300, 0.12, 'sine', 0.07);
      tone(450, 0.16, 'sine', 0.07, 0.1);
      break;
    case 'debut':
      tone(110, 0.35, 'sine', 0.14, 0);
      tone(220, 0.30, 'triangle', 0.10, 0.02);
      tone(330, 0.28, 'sine', 0.08, 0.04);
      tone(440, 0.26, 'sine', 0.07, 0.06);
      break;
    case 'kazakhStep':
      tone(200, 0.06, 'sine', 0.06);
      break;
    case 'undo':
      tone(300, 0.08, 'sine', 0.07);
      break;
    case 'redo':
      tone(400, 0.08, 'sine', 0.07);
      break;
    case 'newgame':
      tone(360, 0.1, 'sine', 0.07, 0);
      tone(480, 0.12, 'sine', 0.07, 0.1);
      break;
    case 'select':
      tone(440, 0.04, 'sine', 0.04);
      break;
    case 'catacombHarvest':
      // Зловещий низкий удар + затухание.
      tone(80, 0.35, 'sawtooth', 0.12, 0);
      tone(160, 0.25, 'triangle', 0.08, 0.03);
      tone(240, 0.2, 'sine', 0.05, 0.06);
      break;
    case 'catacombShift':
      // Короткий «вжух» перестановки.
      tone(300, 0.12, 'sine', 0.06, 0);
      tone(500, 0.12, 'sine', 0.05, 0.08);
      break;
    case 'modifier':
      // Торжественно-тревожный аккорд появления модификатора.
      tone(146.83, 0.4, 'sine', 0.13, 0);
      tone(220, 0.35, 'triangle', 0.1, 0.04);
      tone(293.66, 0.3, 'sine', 0.08, 0.08);
      tone(440, 0.25, 'sine', 0.06, 0.12);
      break;
  }
}