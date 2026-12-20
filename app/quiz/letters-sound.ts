/**
 * Sounds and vibration of 逐字練習, made on the spot with Web Audio (no sound files): a short click for a right letter, a low tone for a wrong one, and two rising notes when the
 * whole name is typed. Quiet by default and can be switched off. Devices that can vibrate also give a short vibration for a wrong letter and for a finished name; iPhone and iPad
 * cannot, and then only the sound and the animation are given. Nothing here throws: without Web Audio the practice simply has no sound.
 */
export type Cue = 'ok' | 'wrong' | 'done';

let context: AudioContext | null = null;
function audio(): AudioContext | null {
  try {
    if (!context) {
      const Ctor = typeof window === 'undefined' ? undefined : (window.AudioContext ?? (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext);
      if (!Ctor) return null;
      context = new Ctor();
    }
    // the first key press is the gesture that lets the browser start the sound
    if (context.state === 'suspended') void context.resume();
    return context;
  } catch {return null;}
}

function tone(ctx: AudioContext, at: number, freq: number, length: number, peak: number, type: OscillatorType, endFreq?: number) {
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, at + length);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), at + Math.min(.008, length / 4));
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(at); osc.stop(at + length + .02);
}

/** `volume` 0 … 1 (the loudest is still soft). */
export function playCue(cue: Cue, volume: number) {
  const v = Math.min(1, Math.max(0, volume)) * .35;
  if (v <= 0) return;
  const ctx = audio(); if (!ctx) return;
  try {
    const t = ctx.currentTime + .005;
    if (cue === 'ok') tone(ctx, t, 1500, .045, v * .6, 'triangle', 1100);
    else if (cue === 'wrong') tone(ctx, t, 150, .16, v, 'sine', 110);
    else {tone(ctx, t, 660, .12, v * .7, 'triangle'); tone(ctx, t + .09, 990, .2, v * .7, 'triangle');}
  } catch {/* no sound this time */}
}

/** A short vibration where the device has one (not on iPhone or iPad, whose browsers have no vibration). */
export function vibrate(cue: Cue) {
  try {
    if (cue === 'ok' || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
    navigator.vibrate(cue === 'wrong' ? 35 : [15, 40, 15]);
  } catch {/* not supported */}
}
