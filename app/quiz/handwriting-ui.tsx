import {forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState} from 'react';
import {Eraser, Keyboard, Maximize2, PenLine, Undo2} from 'lucide-react';
import type {QuizAnswer} from './engine';
import type {QuizStructure} from './catalogue';
import {Name} from './parts';
import {MAX_INK_BYTES, inkBlob, prefersHandwriting, readWritingMode, writeWritingMode, type HandGrade, type WritingMode} from './handwriting';

// ---- the drawing board -------------------------------------------------------------------------------------------------------------------------------------------
type Pt = [number, number, number];   // x, y (CSS px of the board), line width
interface Stroke {pts: Pt[]; kind: string}
export interface PadHandle {clear: () => void; undo: () => void; hasInk: () => boolean; toBlob: () => Promise<Blob | null>}
const INK = '#1f2937', GUIDE = '#c9d0d8';
/** Apple Pencil pressure 0..1 becomes a line 1.5 to 4 px wide; mouse and finger (which report a fixed pressure) draw a steady 2.75 px line. */
export const widthOf = (pressure: number, kind: string) => 1.5 + 2.5 * (kind === 'pen' && pressure > 0 ? Math.min(1, pressure) : .5);

/** Handwriting board (canvas, pointer events). Only exists while a handwritten question is on screen, so leaving the question frees it. A pen that is near or was just used makes the board ignore touches
 *  (palm rejection), and a pen stroke that starts while a palm touch is being drawn removes that touch stroke. */
export const HandwritingPad = forwardRef<PadHandle, {lines: string[]; hint: {zh: string; en: string}; disabled?: boolean; onInk?: (has: boolean) => void}>(function HandwritingPad({lines, hint, disabled, onInk}, ref) {
  const wrap = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Stroke[]>([]), current = useRef<{id: number; stroke: Stroke} | null>(null), lastPen = useRef(-1e9), penDown = useRef(false), size = useRef({w: 300, h: 220, dpr: 1});
  const [has, setHas] = useState(false);
  const report = useCallback(() => {const v = strokes.current.length > 0; setHas(v); onInk?.(v);}, [onInk]);

  const guides = useCallback((ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.save(); ctx.strokeStyle = GUIDE; ctx.fillStyle = '#9aa3ad'; ctx.lineWidth = 1; ctx.setLineDash([2, 4]); ctx.font = '11px system-ui, sans-serif'; ctx.textBaseline = 'bottom';
    lines.forEach((label, i) => {const y = Math.round(h * (i + 1) / (lines.length + .4)); ctx.beginPath(); ctx.moveTo(12, y); ctx.lineTo(w - 12, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillText(label, 12, y - 3); ctx.setLineDash([2, 4]);});
    ctx.restore();
  }, [lines]);
  const paint = useCallback((ctx: CanvasRenderingContext2D, list: Stroke[], scale = 1, dx = 0, dy = 0) => {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.fillStyle = INK;
    for (const s of list) {
      if (s.pts.length === 1) {const [x, y, w] = s.pts[0]; ctx.beginPath(); ctx.arc((x - dx) * scale, (y - dy) * scale, w * scale / 2, 0, Math.PI * 2); ctx.fill(); continue;}
      for (let i = 1; i < s.pts.length; i++) {const a = s.pts[i - 1], b = s.pts[i]; ctx.lineWidth = (a[2] + b[2]) / 2 * scale; ctx.beginPath(); ctx.moveTo((a[0] - dx) * scale, (a[1] - dy) * scale); ctx.lineTo((b[0] - dx) * scale, (b[1] - dy) * scale); ctx.stroke();}
    }
  }, []);
  const redraw = useCallback(() => {
    const c = canvas.current, ctx = c?.getContext('2d'); if (!c || !ctx) return;
    const {w, h, dpr} = size.current; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); guides(ctx, w, h); paint(ctx, strokes.current);
  }, [guides, paint]);
  // the internal resolution follows the size on screen times the device pixel ratio (sharp on Retina)
  useEffect(() => {
    const el = wrap.current, c = canvas.current; if (!el || !c) return;
    const fit = () => {
      const dpr = Math.min(3, window.devicePixelRatio || 1), w = Math.max(120, el.clientWidth), h = Math.max(80, el.clientHeight);
      size.current = {w, h, dpr}; c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); redraw();
    };
    fit();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null; ro?.observe(el);
    window.addEventListener('resize', fit);
    return () => {ro?.disconnect(); window.removeEventListener('resize', fit);};
  }, [redraw]);
  useEffect(redraw, [lines, redraw]);
  // any pen event anywhere on the page tells the board a pen is in use
  useEffect(() => {
    const mark = (e: PointerEvent) => {if (e.pointerType === 'pen') lastPen.current = performance.now();};
    const events = ['pointerover', 'pointermove', 'pointerdown', 'pointerup'] as const;
    events.forEach(n => window.addEventListener(n, mark, true));
    return () => events.forEach(n => window.removeEventListener(n, mark, true));
  }, []);

  const point = (e: PointerEvent | React.PointerEvent): Pt => {
    const r = canvas.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top, widthOf(e.pressure, e.pointerType)];
  };
  const penNear = () => penDown.current || performance.now() - lastPen.current < 2000;
  const down = (e: React.PointerEvent) => {
    if (disabled) return;
    if (e.pointerType === 'touch' && penNear()) return;                      // palm rejection
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.pointerType === 'pen') {
      penDown.current = true; lastPen.current = performance.now();
      if (current.current && current.current.stroke.kind === 'touch') {strokes.current = strokes.current.filter(s => s !== current.current!.stroke); current.current = null; redraw();}  // a palm landed before the pen
    }
    if (current.current) return;
    e.preventDefault(); try {canvas.current!.setPointerCapture(e.pointerId);} catch {/* not capturable */}
    const stroke: Stroke = {pts: [point(e)], kind: e.pointerType}; current.current = {id: e.pointerId, stroke}; strokes.current.push(stroke);
    const ctx = canvas.current!.getContext('2d')!; ctx.setTransform(size.current.dpr, 0, 0, size.current.dpr, 0, 0); paint(ctx, [stroke]); report();
  };
  const move = (e: React.PointerEvent) => {
    const cur = current.current; if (!cur || cur.id !== e.pointerId) return;
    e.preventDefault();
    const native = e.nativeEvent as PointerEvent, events = typeof native.getCoalescedEvents === 'function' ? native.getCoalescedEvents() : [];
    const ctx = canvas.current!.getContext('2d')!; ctx.setTransform(size.current.dpr, 0, 0, size.current.dpr, 0, 0);
    for (const ev of events.length ? events : [native]) {
      const p = point(ev), pts = cur.stroke.pts, prev = pts[pts.length - 1];
      if (Math.hypot(p[0] - prev[0], p[1] - prev[1]) < .6) continue;
      pts.push(p); paint(ctx, [{pts: [prev, p], kind: cur.stroke.kind}]);
    }
  };
  const up = (e: React.PointerEvent) => {
    if (e.pointerType === 'pen') penDown.current = false;
    if (current.current?.id === e.pointerId) current.current = null;
  };
  const undo = useCallback(() => {strokes.current.pop(); current.current = null; redraw(); report();}, [redraw, report]);
  const clear = useCallback(() => {strokes.current = []; current.current = null; redraw(); report();}, [redraw, report]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'z' || e.shiftKey) return;
      const t = e.target as HTMLElement | null; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      e.preventDefault(); undo();
    };
    window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key);
  }, [undo]);

  useImperativeHandle(ref, () => ({
    clear, undo, hasInk: () => strokes.current.length > 0,
    /** A picture of the writing only (white background, cropped to the ink): PNG, made smaller until it is at most 40 KB. */
    toBlob: async () => {
      const list = strokes.current.filter(s => s.pts.length); if (!list.length) return null;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const s of list) for (const [x, y] of s.pts) {x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);}
      const pad = 14; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 += pad; y1 += pad;
      const w = Math.max(60, x1 - x0), h = Math.max(40, y1 - y0);
      let scale = Math.min(2, 900 / w), best: Blob | null = null;
      for (let i = 0; i < 8; i++) {
        const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * scale)); c.height = Math.max(1, Math.round(h * scale));
        const ctx = c.getContext('2d'); if (!ctx) return null;
        ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, c.width, c.height); paint(ctx, list, scale, x0, y0);
        const blob = await new Promise<Blob | null>(resolve => c.toBlob(resolve, 'image/png'));
        if (blob && (!best || blob.size < best.size)) best = blob;
        if (blob && blob.size <= MAX_INK_BYTES) return blob;
        scale *= .8;
      }
      return best;
    },
  }), [clear, undo, paint]);

  return <div className={`hand-pad ${disabled ? 'is-disabled' : ''}`} ref={wrap} role="group" aria-label="手寫作答區 Handwriting area">
    <canvas ref={canvas} className="hand-canvas" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onContextMenu={e => e.preventDefault()} aria-label="在這裡手寫答案 Write your answer here"/>
    {!has && <p className="hand-hint" aria-hidden="true"><span lang="zh-Hant">{hint.zh}</span><small lang="en">{hint.en}</small></p>}
    <div className="hand-tools">
      <button type="button" data-slot="quiz-button" className="hand-tool" onClick={undo} disabled={!has} aria-label="復原上一筆 Undo"><Undo2 size={14}/><span>復原 Undo</span></button>
      <button type="button" data-slot="quiz-button" className="hand-tool" onClick={clear} disabled={!has} aria-label="清除 Clear"><Eraser size={14}/><span>清除 Clear</span></button>
    </div>
  </div>;
});

// ---- typing / handwriting switch ----------------------------------------------------------------------------------------------------------------------------------
/** The remembered mode (typing on a computer, handwriting on a touch device the first time); switching it is remembered for the next question and the next visit. */
export function useWritingMode(): [WritingMode, (m: WritingMode) => void] {
  const [mode, setMode] = useState<WritingMode>(() => readWritingMode(prefersHandwriting()));
  const set = useCallback((m: WritingMode) => {setMode(m); writeWritingMode(m);}, []);
  return [mode, set];
}
export function WritingSwitch({mode, onChange, disabled}: {mode: WritingMode; onChange: (m: WritingMode) => void; disabled?: boolean}) {
  const toHand = mode === 'typing';
  return <div className="hand-switch"><button type="button" data-slot="quiz-button" className="quiz-text-button" disabled={disabled} onClick={() => onChange(toHand ? 'handwriting' : 'typing')}>
    {toHand ? <PenLine size={15}/> : <Keyboard size={15}/>}<span>{toHand ? '改用手寫' : '改用打字'}<small>{toHand ? 'Switch to handwriting' : 'Switch to typing'}</small></span></button></div>;
}

// ---- checking the answer ------------------------------------------------------------------------------------------------------------------------------------------
export function useObjectUrl(blob: Blob | null | undefined) {
  const url = useMemo(() => blob ? URL.createObjectURL(blob) : '', [blob]);
  useEffect(() => () => {if (url) URL.revokeObjectURL(url);}, [url]);
  return url;
}
const GRADES: {grade: Exclude<HandGrade, 'unknown'>; key: string; zh: string; en: string}[] = [
  {grade: 'correct', key: '1', zh: '全對', en: 'Correct'}, {grade: 'partial', key: '2', zh: '部分對', en: 'Partly correct'}, {grade: 'wrong', key: '3', zh: '錯', en: 'Wrong'},
];
export const GRADE_LABEL: Record<HandGrade, string> = {correct: '全對 Correct', partial: '部分對 Partly correct', wrong: '錯 Wrong', unknown: '不知道，已看答案 Show answer'};

/** My handwriting on the left, the correct answer on the right, and (while grading) the three self-grade buttons with the keys 1, 2, 3. `last` is the picture of an earlier try of the same structure. */
export function HandCompare({target, mine, last, grade, onGrade, onPrevious, canPrevious}: {
  target: QuizStructure; mine: Blob | null; last?: Blob | null; grade?: HandGrade; onGrade?: (g: Exclude<HandGrade, 'unknown'>) => void; onPrevious?: () => void; canPrevious?: boolean;
}) {
  const mineUrl = useObjectUrl(mine), lastUrl = useObjectUrl(last);
  const grading = !!onGrade;
  useEffect(() => {
    if (!onGrade) return;
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null; if (e.ctrlKey || e.metaKey || e.altKey || (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA'))) return;
      const g = GRADES.find(x => x.key === e.key); if (g) {e.preventDefault(); onGrade(g.grade);}
    };
    window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key);
  }, [onGrade]);
  return <section className="hand-compare" aria-label="對答案 Check answer">
    <div className="hand-columns">
      <div><span className="hand-col-label">我的手寫 <small>My answer</small></span>{mineUrl ? <img src={mineUrl} alt="我的手寫答案 My handwritten answer"/> : <p className="hand-blank">（沒有寫）<small>Nothing written</small></p>}
        {lastUrl && <details className="hand-last"><summary>上次的手寫 <small>Last time</small></summary><img src={lastUrl} alt="上次的手寫答案 Previous handwriting"/></details>}</div>
      <div><span className="hand-col-label">正確答案 <small>Correct answer</small></span><b className="hand-correct"><Name structure={target}/></b></div>
    </div>
    {grading ? <div className="hand-grade" role="group" aria-label="自評 Self-grade">
      <p>和正確答案比一比，給自己評分<small>Compare with the correct answer and grade yourself</small></p>
      <div className="hand-grade-row">{GRADES.map(g => <button key={g.grade} type="button" data-slot="quiz-button" className={`hand-grade-button is-${g.grade}`} aria-keyshortcuts={g.key} onClick={() => onGrade!(g.grade)}><b>{g.zh}</b><small>{g.en}</small><kbd>{g.key}</kbd></button>)}</div>
      {onPrevious && <button type="button" data-slot="quiz-button" className="quiz-text-button hand-previous" disabled={!canPrevious} onClick={onPrevious}>復原上一張 <small>Previous</small></button>}
    </div> : grade && <p className={`hand-graded is-${grade}`} role="status">你的自評：{GRADE_LABEL[grade]}</p>}
  </section>;
}

/** A handwritten answer that has been graded: the same side-by-side, the grade, and whether it goes to the mistakes. The picture comes from IndexedDB (the copy in memory is used when the browser keeps none). */
export function HandAnswered({target, answer, fallback, last, onZoom}: {target: QuizStructure; answer: QuizAnswer; fallback: Blob | null; last?: Blob | null; onZoom?: () => void}) {
  const [blob, setBlob] = useState<Blob | null>(fallback);
  useEffect(() => {
    let live = true; setBlob(fallback);
    if (answer.inkKey) void inkBlob(answer.inkKey).then(b => {if (live && b) setBlob(b);});
    return () => {live = false;};
  }, [answer.inkKey, fallback]);
  const hand = answer.hand ?? 'wrong';
  return <div className={`quiz-feedback is-${hand === 'correct' ? 'correct' : hand === 'partial' ? 'close' : 'wrong'}`} role="status" aria-live="polite">
    <HandCompare target={target} mine={blob} last={last} grade={hand}/>
    {hand !== 'correct' && <p className="quiz-close-note">{hand === 'partial' ? '部分對計 0.5 分，此題列入錯題。' : '此題列入錯題。'}<small>{hand === 'partial' ? 'Partly correct counts 0.5 and goes to the mistakes.' : 'Added to the mistakes.'}</small></p>}
    {onZoom && <button data-slot="quiz-button" className="quiz-text-button" onClick={onZoom}><Maximize2 size={15}/>放大至目標</button>}
  </div>;
}

/** A small copy of a handwritten answer (the review list of the exam). */
export function InkThumb({blob}: {blob: Blob | null | undefined}) {
  const url = useObjectUrl(blob);
  return url ? <img className="hand-thumb" src={url} alt="我的手寫答案 My handwritten answer"/> : null;
}
