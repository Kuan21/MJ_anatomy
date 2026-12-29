/** 模擬考試的提示音：最後 5 秒每秒一聲滴答、時間到一聲鐘聲、考完三聲鐘聲。聲音全部在瀏覽器裡用 Web Audio 現場合成（正弦波加指數衰減），不載入、不複製任何音檔或影片。
 * 瀏覽器要在使用者點擊之後才允許出聲，所以 `unlock()` 在按下「開始考試」時呼叫；沒有 Web Audio 的環境（測試、舊瀏覽器）一律靜音，不丟錯。 */
export const TICK_FROM = 5;

/** The whole seconds whose tick falls between two readings of the clock (`prev` before, `now` after, both seconds left): 5, 4, 3, 2, 1 each tick once, when the clock reaches it. Time up (0) is the bell, not a tick. */
export function ticksBetween(prev: number, now: number): number[] {
  const out: number[] = [];
  for (let s = TICK_FROM; s >= 1; s--) if (prev > s && now <= s) out.push(s);
  return out;
}

/** A bell is a few inharmonic partials that each die away at its own speed; the numbers are the ratio to the base pitch, the loudness and how long it rings (seconds). */
export const BELL_PARTIALS: readonly {ratio: number; gain: number; decay: number}[] = [
  {ratio: 1, gain: 1, decay: 1.6}, {ratio: 2.01, gain: .5, decay: 1.1}, {ratio: 2.76, gain: .32, decay: .8}, {ratio: 5.4, gain: .14, decay: .45},
];
export const BELL_PITCH = 523.25;
export const TICK_PITCH = {normal: 880, last: 1320};

type Ctx = AudioContext;
let ctx: Ctx | null = null;
function context(): Ctx | null {
  if (ctx) return ctx;
  try {
    const Ctor = (globalThis as {AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext}).AudioContext ?? (globalThis as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    return ctx;
  } catch { return null; }
}
/** Call from a click (the start button): the browser then lets the page make sound. */
export function unlock(): void {
  try { const c = context(); if (c && c.state === 'suspended') void c.resume(); } catch { /* silent */ }
}
function tone(c: Ctx, at: number, pitch: number, gain: number, decay: number) {
  const osc = c.createOscillator(), amp = c.createGain();
  osc.type = 'sine'; osc.frequency.setValueAtTime(pitch, at);
  amp.gain.setValueAtTime(0.0001, at); amp.gain.exponentialRampToValueAtTime(gain, at + .006); amp.gain.exponentialRampToValueAtTime(.0001, at + decay);
  osc.connect(amp).connect(c.destination); osc.start(at); osc.stop(at + decay + .05);
}
/** One short tick; the last one (1 second left) is higher. */
export function tick(secondsLeft: number): void {
  try { const c = context(); if (!c || c.state !== 'running') return; tone(c, c.currentTime, secondsLeft <= 1 ? TICK_PITCH.last : TICK_PITCH.normal, .12, .09); } catch { /* silent */ }
}
/** `times` bell strokes, .55 s apart (time up: 1, the end of the exam: 3). */
export function bell(times = 1): void {
  try {
    const c = context(); if (!c || c.state !== 'running') return;
    for (let k = 0; k < Math.max(1, Math.min(3, times)); k++) for (const p of BELL_PARTIALS) tone(c, c.currentTime + k * .55, BELL_PITCH * p.ratio, .16 * p.gain, p.decay);
  } catch { /* silent */ }
}
