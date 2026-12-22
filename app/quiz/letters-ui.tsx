import {useCallback, useEffect, useMemo, useRef, useState, type CSSProperties} from 'react';
import {Eye, Lightbulb, Settings2, Type} from 'lucide-react';
import {clockText, doneCount, dotsSkipped, lettersName, lettersResult, nextSlot, press, readLetterSettings, slotsOf, typeableCount, writeLetterSettings, type LetterSettings, type LetterSlot} from './letters';
import {playCue, vibrate, type Cue} from './letters-sound';
import type {QuizStructure} from './catalogue';

/** The saved settings of 逐字練習 (作答方式, sound, volume, hint text), shared by the Quiz setup screen and the question screen. */
export function useLetterSettings(): [LetterSettings, (patch: Partial<LetterSettings>) => void] {
  const [settings, setSettings] = useState<LetterSettings>(() => readLetterSettings());
  const update = useCallback((patch: Partial<LetterSettings>) => setSettings(old => {const next = {...old, ...patch}; writeLetterSettings(next); return next;}), []);
  return [settings, update];
}

/** While the on-screen keyboard is open (the visible part of the page is clearly shorter than the window), the page is fitted into the visible part, so that the model, the name and
 * the keyboard are stacked and nothing is hidden behind the keyboard (iPhone and iPad do not shrink the page for the keyboard; they only shrink the visible part). */
export function useKeyboardFit(active: boolean): boolean {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const vv = typeof window === 'undefined' ? undefined : window.visualViewport;
    if (!active || !vv) {setOpen(false); return;}
    const root = document.documentElement;
    const fit = () => {
      const shown = window.innerHeight - vv.height > 120;
      root.style.setProperty('--letters-vh', `${Math.round(vv.height)}px`);
      root.style.setProperty('--letters-top', `${Math.round(vv.offsetTop)}px`);
      setOpen(shown);
    };
    fit();
    vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit);
    return () => {vv.removeEventListener('resize', fit); vv.removeEventListener('scroll', fit); root.style.removeProperty('--letters-vh'); root.style.removeProperty('--letters-top'); setOpen(false);};
  }, [active]);
  return open;
}

export interface LettersFinish {typed: string; wrong: number; hints: number; result: 'correct' | 'close' | 'skipped'}
type SlotState = 'done' | 'hinted' | 'revealed' | 'current' | 'pending';

/** One name typed letter by letter. The component (and its input) stays mounted from one question to the next and starts over when `questionKey` changes: on iPhone and iPad the
 * keyboard only opens from a tap, so the input that has the focus must not be replaced between questions. */
export function LettersPractice({questionKey, target, needSide, ready, settings, onSettings, streak, wrongBefore, startedAt, onFinish, onTyping}: {
  questionKey: string; target: QuizStructure; needSide: boolean; ready: boolean; settings: LetterSettings; onSettings: (patch: Partial<LetterSettings>) => void;
  /** Names in a row typed with no wrong letter and no hint (before this one). */
  streak: number;
  /** Wrong letters of the earlier names of this round. */
  wrongBefore: number;
  startedAt: number;
  onFinish: (finish: LettersFinish) => void;
  /** The input has the focus (the on-screen keyboard may be open). */
  onTyping?: (typing: boolean) => void;
}) {
  const touch = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  const name = useMemo(() => lettersName(target.name, needSide, settings.abbr), [target.name, needSide, settings.abbr]);
  const dots = settings.abbr && !dotsSkipped(settings, touch);
  const slots = useMemo(() => slotsOf(name, dots), [name, dots]);
  // a new question, or a change of 考試縮寫 or 「.」自動跳過 during a question, starts the name over
  const runKey = `${questionKey}|${name}|${dots}`;
  const total = typeableCount(slots);
  const [pos, setPos] = useState(() => nextSlot(slots, 0)), [wrong, setWrong] = useState(0), [hints, setHints] = useState(0), [hinted, setHinted] = useState<number[]>([]);
  const [revealed, setRevealed] = useState(false), [miss, setMiss] = useState<{char: string; tick: number} | null>(null), [pop, setPop] = useState(-1), [panel, setPanel] = useState(false), [focused, setFocused] = useState(false);
  const [now, setNow] = useState(() => Date.now()), [shownKey, setShownKey] = useState(runKey);
  if (shownKey !== runKey) {
    // start over (during render, so the old name is never drawn with the new letters)
    setShownKey(runKey); setPos(nextSlot(slots, 0)); setWrong(0); setHints(0); setHinted([]); setRevealed(false); setMiss(null); setPop(-1);
  }
  const input = useRef<HTMLInputElement>(null), finishedKey = useRef(''), state = useRef({pos, wrong, hints});
  state.current = shownKey === runKey ? {pos, wrong, hints} : {pos: nextSlot(slots, 0), wrong: 0, hints: 0};
  const isFinished = () => finishedKey.current === questionKey;
  const over = isFinished() || pos >= slots.length || revealed;
  const live = useRef<HTMLParagraphElement>(null);

  useEffect(() => {const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t);}, []);
  useEffect(() => {if (ready && !(typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches && document.activeElement !== input.current)) input.current?.focus({preventScroll: true});}, [ready, questionKey]);
  useEffect(() => {if (live.current) live.current.textContent = '';}, [questionKey]);
  useEffect(() => {if (!miss) return; const t = setTimeout(() => setMiss(null), 450); return () => clearTimeout(t);}, [miss]);

  const cue = useCallback((c: Cue) => {if (settings.sound) playCue(c, settings.volume); vibrate(c);}, [settings.sound, settings.volume]);
  const finish = useCallback((result: 'correct' | 'close' | 'skipped', w: number, h: number) => {
    if (isFinished()) return;
    finishedKey.current = questionKey;
    if (result !== 'skipped') cue('done');
    if (live.current) live.current.textContent = result === 'skipped' ? `答案：${name}` : `完成：${name}`;
    onFinish({typed: name, wrong: w, hints: h, result});
  }, [cue, name, onFinish, questionKey]);

  const type = useCallback((text: string) => {
    if (!ready || isFinished()) return;
    let {pos: p, wrong: w} = state.current;
    const h = state.current.hints;
    for (const char of text) {
      const step = press(slots, p, char);
      if (step.result === 'ok') {setPop(p); p = step.pos; cue('ok');}
      else if (step.result === 'wrong') {w++; setMiss(m => ({char, tick: (m?.tick ?? 0) + 1})); cue('wrong');}
      if (p >= slots.length) break;
    }
    state.current = {pos: p, wrong: w, hints: h};
    setPos(p); setWrong(w);
    if (p >= slots.length) finish(lettersResult({wrong: w, hints: h, revealed: false}), w, h);
  }, [ready, slots, cue, finish, questionKey]);

  // a key pressed while the focus is elsewhere (after turning the model) still types; inside another field it is left alone
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
      const el = document.activeElement as HTMLElement | null;
      if (el === input.current || (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable))) return;
      if (e.key === ' ' && el?.tagName === 'BUTTON') return;
      e.preventDefault(); type(e.key);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [type]);

  const hint = () => {
    if (!ready || over) return;
    const at = nextSlot(slots, pos), next = nextSlot(slots, at + 1), h = hints + 1;
    setHinted(list => [...list, at]); setHints(h); setPos(next); setPop(at);
    state.current = {pos: next, wrong, hints: h};
    if (next >= slots.length) finish(lettersResult({wrong, hints: h, revealed: false}), wrong, h);
    input.current?.focus({preventScroll: true});
  };
  // the buttons do not take the focus from the input, so the on-screen keyboard stays open
  const keepFocus = (e: {preventDefault: () => void}) => {if (document.activeElement === input.current) e.preventDefault();};
  const reveal = () => {if (!ready || over) return; setRevealed(true); finish('skipped', wrong, hints);};

  const stateOf = (i: number, slot: LetterSlot): SlotState => {
    if (!slot.typeable) return i < pos || over ? 'done' : 'pending';
    if (i < pos) return hinted.includes(i) ? 'hinted' : 'done';
    if (revealed) return 'revealed';
    return i === nextSlot(slots, pos) && !over ? 'current' : 'pending';
  };
  // words are kept whole when the line wraps
  const words = useMemo(() => {
    const out: {start: number; slots: LetterSlot[]}[] = [];
    slots.forEach((slot, i) => {
      if (slot.char === ' ') {out.push({start: i + 1, slots: []}); return;}
      if (!out.length) out.push({start: i, slots: []});
      out[out.length - 1].slots.push(slot);
    });
    return out.filter(w => w.slots.length);
  }, [slots]);
  const done = over && !revealed ? total : doneCount(slots, pos);

  return <div className={`letters is-hint-${settings.hint}${over ? ' is-over' : ''}${revealed ? ' is-revealed' : ''}`} data-letters-state={revealed ? 'revealed' : over ? 'done' : 'typing'}>
    <div className="letters-bar" aria-label="本回統計">
      <span><small>連續答對</small><b data-letters-streak>{streak}</b></span>
      <span><small>錯字</small><b data-letters-wrong className={wrongBefore + wrong ? 'is-bad' : ''}>{wrongBefore + wrong}</b></span>
      <span><small>計時</small><b data-letters-clock>{clockText((now - startedAt) / 1000)}</b></span>
      <button type="button" data-slot="quiz-button" className="letters-gear" aria-expanded={panel} aria-controls="letters-settings" aria-label="逐字練習設定" onClick={() => setPanel(v => !v)}><Settings2 size={16}/></button>
    </div>
    {panel && <div className="letters-settings" id="letters-settings">
      <label className="quiz-context-toggle"><input type="checkbox" checked={settings.sound} onChange={e => onSettings({sound: e.target.checked})}/>音效</label>
      <label className="quiz-slider letters-volume">音量<input type="range" min={0} max={1} step={.05} value={settings.volume} disabled={!settings.sound} onChange={e => onSettings({volume: +e.target.value})} aria-label="音量"/></label>
      <label className="quiz-context-toggle letters-abbr"><input type="checkbox" checked={settings.abbr} onChange={e => onSettings({abbr: e.target.checked})}/><span>考試縮寫<small>用縮寫寫答案，例如 a.、n.、Sup.</small></span></label>
      <label className="quiz-context-toggle letters-dots"><input type="checkbox" checked={dotsSkipped(settings, touch)} disabled={!settings.abbr} onChange={e => onSettings({dotSkip: e.target.checked})}/><span>「.」自動跳過<small>{touch ? '觸控裝置預設跳過' : '電腦預設要自己打「.」'}</small></span></label>
      <div className="quiz-segmented" role="group" aria-label="提示字">{([['text', '顯示提示字'], ['blanks', '只顯示字數底線']] as const).map(([id, label]) => <button type="button" data-slot="quiz-button" key={id} aria-pressed={settings.hint === id} onClick={() => onSettings({hint: id})}>{label}</button>)}</div>
    </div>}
    <h1 className="quiz-target quiz-target-hidden" tabIndex={-1}>紫色標示的是什麼構造？</h1>
    <label className="letters-line" htmlFor="letters-input" aria-label={`英文名稱，共 ${total} 個字母，已打 ${done} 個`}>
      {words.map(word => <span className="letters-word" key={word.start}>{word.slots.map((slot, j) => {
        const i = word.start + j, s = stateOf(i, slot), showMiss = s === 'current' && miss;
        return <span className={`letter is-${s}${slot.typeable ? '' : ' is-mark'}${showMiss ? ' is-miss' : ''}${i === pop && (s === 'done' || s === 'hinted') ? ' is-pop' : ''}`} key={showMiss ? `${i}m${miss.tick}` : i} aria-hidden="true">{showMiss ? miss.char : slot.char}</span>;
      })}</span>)}
    </label>
    <input id="letters-input" ref={input} className="letters-input" value="" onChange={e => type(e.target.value)} onFocus={() => {setFocused(true); onTyping?.(true);}} onBlur={() => {setFocused(false); onTyping?.(false);}}
      onKeyDown={e => {if (e.key === 'Enter') e.preventDefault();}}
      autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} lang="en" inputMode="text" enterKeyHint="next" aria-label="逐字輸入英文名稱"/>
    {target.chinese && <p className="letters-zh" lang="zh-Hant">{target.chinese}</p>}
    {touch && !focused && !over && ready && <p className="letters-tap"><Type size={14}/>點上面的名稱開始輸入</p>}
    <div className="letters-actions">
      <button type="button" data-slot="quiz-button" className="quiz-secondary" disabled={!ready || over} onMouseDown={keepFocus} onClick={hint}><Lightbulb size={16}/>提示<small>下一個字母</small></button>
      <button type="button" data-slot="quiz-button" className="quiz-secondary" disabled={!ready || over} onMouseDown={keepFocus} onClick={reveal}><Eye size={16}/>顯示答案</button>
      <span className="letters-hints">已用提示 <b data-letters-hints>{hints}</b> 次</span>
    </div>
    <div className="letters-progress" aria-hidden="true"><i style={{width: `${total ? (done / total) * 100 : 0}%`}}/></div>
    <p className="letters-progress-text">{done} / {total} 個字母</p>
    <p className="letters-live" ref={live} role="status" aria-live="polite"/>
  </div>;
}

/** 改用逐字練習 / 改回一般作答, under the answer of 看結構寫名稱. */
export function LettersSwitch({on, onChange, disabled}: {on: boolean; onChange: (on: boolean) => void; disabled?: boolean}) {
  return <div className="hand-switch letters-switch"><button type="button" data-slot="quiz-button" className="quiz-text-button" data-letters-switch={on ? 'off' : 'on'} disabled={disabled} onClick={() => onChange(!on)}>
    <Type size={15}/><span>{on ? '改回一般作答' : '改用逐字練習'}<small>{on ? 'Type or handwrite the whole name' : 'Type the English name letter by letter'}</small></span></button></div>;
}

/** The finishing effect: a small burst of dots around the target on the model (none with reduced motion). */
export function LettersBurst({x, y}: {x: number; y: number}) {
  const dots = useMemo(() => Array.from({length: 14}, (_, i) => ({a: (i / 14) * 360 + (i % 2 ? 9 : -9), d: 34 + (i % 3) * 14, hue: i % 3})), []);
  return <div className="letters-burst" style={{left: `${x * 100}%`, top: `${y * 100}%`}} aria-hidden="true">{dots.map((dot, i) => <i key={i} data-hue={dot.hue} style={{'--a': `${dot.a}deg`, '--d': `${dot.d}px`} as CSSProperties}/>)}</div>;
}

/** A name that was done in 逐字練習, when it is looked at again from the results. */
export function LettersAnswered({target, needSide, abbr, answer}: {target: QuizStructure; needSide: boolean; abbr: boolean; answer: {result?: string; typed?: string; letters?: {wrong: number; hints: number}}}) {
  const label = answer.result === 'correct' ? '答對' : answer.result === 'close' ? '用了提示' : '已顯示答案';
  return <div className={`quiz-feedback is-${answer.result === 'correct' ? 'correct' : answer.result === 'close' ? 'close' : 'wrong'}`} role="status">
    <div className="quiz-feedback-title"><strong>逐字練習：{label}</strong></div>
    <p className="letters-answer" lang="en">{answer.typed ?? lettersName(target.name, needSide, abbr)}</p>
    {target.chinese && <p className="letters-zh" lang="zh-Hant">{target.chinese}</p>}
    <p className="letters-answer-note">錯字 {answer.letters?.wrong ?? 0} 個 · 提示 {answer.letters?.hints ?? 0} 次</p>
  </div>;
}
