import {useEffect, useMemo, useRef, useState} from 'react';
import {ArrowLeft, ArrowRight, Check, Maximize2, X} from 'lucide-react';
import {FOCUS_COUNT_LEARN, QUIZ_CATEGORIES, QUIZ_REGIONS, orderedRegions, type QuizCatalogue, type QuizRegionId, type QuizSettings, type QuizStructure} from './catalogue';
import {AnswerCard, QuizScene} from './parts';
import {ModeNav} from './mode-nav';
import {namingPool} from './level2';
import {judgeName, relationOf} from './naming';
import {seededShuffle} from './seeded';
import {useCatalogue} from './use-catalogue';
import type {QuizView} from './viewer';
import {MAX_ZOOM_POINTS, ZOOM_QUESTIONS, ZOOM_STAGES, canZoomOut, giveUp, guess, scaleOf, startRound, zoomOut, type ZoomRound} from './zoom-guess';
import {TypoToggle, useTypoTolerance} from './typo-pref';
import './quiz.css';

const FOCUS = {count: FOCUS_COUNT_LEARN};
/** 拉近猜 (#/zoom): choose a region, then ten questions; each opens with the camera very close on the structure and steps back (the whole structure, then its surroundings) when you ask or guess wrong; the earlier the right answer, the more points. */
export default function ZoomGuess() {
  useEffect(() => {document.title = '拉近猜 · MJ Anatomy';}, []);
  const [regionId, setRegionId] = useState<QuizRegionId | null>(null);
  return <main className="quiz-app zoom-guess" lang="zh-Hant">
    <header className="quiz-header">
      <a className="quiz-back" href="#/" aria-label="返回圖譜"><ArrowLeft size={18}/><span>返回圖譜</span></a>
      <ModeNav current="zoom"/>
      <span className="quiz-header-tag">拉近猜</span>
    </header>
    {regionId ? <ZoomRegion key={regionId} regionId={regionId} onBack={() => setRegionId(null)}/> : <div className="quiz-hub-content"><section className="quiz-intro quiz-intro-wide zoom-intro">
      <h1 tabIndex={-1}>拉近猜</h1>
      <p>鏡頭一開始貼得很近，只看到構造的一小部分：認得就直接寫名稱，越早答對分數越高（特寫 {ZOOM_STAGES[0].points} 分，每拉遠一階少 1 分）。不確定就按「再拉遠」，鏡頭會退一階；答錯也會退一階，讓你再看一次。每次 {ZOOM_QUESTIONS} 題。</p>
      <div className="quiz-system-grid zoom-regions" role="group" aria-label="選擇區域">{orderedRegions().map(r => <button key={r.id} type="button" data-slot="quiz-button" className="quiz-secondary" data-region={r.id} onClick={() => setRegionId(r.id as QuizRegionId)}>{r.label}<small>{r.english}</small></button>)}</div>
    </section></div>}
  </main>;
}

function ZoomRegion({regionId, onBack}: {regionId: QuizRegionId; onBack: () => void}) {
  const typo = useTypoTolerance();
  const region = QUIZ_REGIONS[regionId], {catalogue, error: catalogueError, reload} = useCatalogue(regionId);
  const settings = useMemo<QuizSettings>(() => ({section: 'all', side: region.defaultSide ?? 'right', systems: [], categories: QUIZ_CATEGORIES.map(c => c.id), scope: 'all', count: 9999}), [region]);
  const seed = useRef(`zoom:${regionId}:${Date.now()}`);
  const [round, setRound] = useState(0);   // another set of ten starts a new seed
  const questions = useMemo(() => catalogue ? seededShuffle(namingPool(catalogue, settings).filter(s => !(s as {viewOnly?: true}).viewOnly), `${seed.current}:${round}`).slice(0, ZOOM_QUESTIONS) : [], [catalogue, settings, round]);
  const [index, setIndex] = useState(0), [state, setState] = useState<ZoomRound>(startRound()), [scores, setScores] = useState<{name: string; points: number}[]>([]);
  const [typed, setTyped] = useState(''), [note, setNote] = useState(''), [slip, setSlip] = useState<{mine: string; spelling: string} | null>(null), [command, setCommand] = useState<{id: number; view: QuizView}>({id: 0, view: 'front'});
  const [readiness, setReadiness] = useState({key: '', ready: false}), [error, setError] = useState(''), [sceneRetry, setSceneRetry] = useState(0), [load, setLoad] = useState({loaded: 0, total: 0});
  const input = useRef<HTMLInputElement>(null);
  const target: QuizStructure | undefined = questions[index];
  const questionKey = target ? `${round}:${index}:${target.id}` : '', ready = readiness.key === questionKey && readiness.ready && !error;
  const related = useMemo(() => catalogue && target ? catalogue.structures.filter(s => s.id !== target.id && s.system === target.system && relationOf(s, target)) : [], [catalogue, target]);
  useEffect(() => {if (ready) input.current?.focus();}, [ready, questionKey]);
  const back = (next: ZoomRound) => {setState(next); if (next.stage !== state.stage) setCommand(c => ({id: c.id + 1, view: 'know'}));};

  if (catalogueError) return <div className="quiz-hub-content"><section className="quiz-intro quiz-intro-wide" role="alert"><p>{catalogueError}</p><button data-slot="quiz-button" className="quiz-primary" onClick={reload}>重試</button> <button data-slot="quiz-button" className="quiz-secondary" onClick={onBack}>換區域</button></section></div>;
  if (!catalogue) return <div className="quiz-hub-content"><section className="quiz-intro quiz-intro-wide" role="status"><span className="quiz-spinner"/> 載入題庫…</section></div>;
  if (!questions.length) return <div className="quiz-hub-content"><section className="quiz-intro quiz-intro-wide" role="status"><p>這個區域目前沒有可出的題目。</p><button data-slot="quiz-button" className="quiz-secondary" onClick={onBack}>換區域</button></section></div>;
  if (index >= questions.length) {
    const total = scores.reduce((n, s) => n + s.points, 0);
    return <section className="quiz-summary zoom-result" aria-label="拉近猜成績">
      <span className="quiz-kicker">ZOOM GUESS</span><h1 tabIndex={-1}>拉近猜完成。</h1>
      <div className="quiz-result-score"><strong>{total}</strong><span>/ {questions.length * ZOOM_STAGES[0].points}<small>分（每題最高 {ZOOM_STAGES[0].points} 分）</small></span></div>
      <ol className="zoom-scores">{scores.map((s, i) => <li key={i}>{s.name}<b>{s.points} 分</b></li>)}</ol>
      <div className="quiz-summary-actions"><button data-slot="quiz-button" className="quiz-primary" onClick={() => {setRound(r => r + 1); setIndex(0); setState(startRound()); setScores([]); setTyped(''); setNote(''); setSlip(null);}}>再玩一組</button><button data-slot="quiz-button" className="quiz-secondary" onClick={onBack}>換區域</button></div>
    </section>;
  }
  const catalogueOf: QuizCatalogue = catalogue;
  const submit = () => {
    if (!target || state.done || !typed.trim()) return;
    const verdict = judgeName(typed.trim(), target, {language: 'any', needSide: false, typo}, related, catalogue.structures);
    if (verdict.result === 'close') {setNote('接近了，但寫法不對，這題算錯。'); return;}
    const next = guess(state, verdict.result === 'correct');
    setSlip(verdict.result === 'correct' && verdict.typo && verdict.best ? {mine: typed.trim(), spelling: verdict.best} : null);
    setNote(verdict.result === 'correct' ? (verdict.typo ? `答對了，正確拼法是 ${verdict.best}。` : '') : next.done ? '' : '不對，鏡頭拉遠一階，再看一次。'); back(next); setTyped('');
  };
  const finish = (r: ZoomRound) => {setScores(s => [...s, {name: target!.chinese ? `${target!.name}（${target!.chinese}）` : target!.name, points: r.points}]);};
  const nextQuestion = () => {finish(state); setIndex(i => i + 1); setState(startRound()); setTyped(''); setNote(''); setSlip(null); setCommand(c => ({id: c.id + 1, view: 'front'}));};
  const stage = ZOOM_STAGES[state.stage];
  return <div className="quiz-play-layout is-naming zoom-layout">
    <section className="quiz-stage" aria-label="3D 模型，鏡頭貼近要猜的構造">
      <QuizScene key={`${regionId}:${sceneRetry}`} catalogue={catalogueOf} view={{key: questionKey, target: target!, section: 'all', side: 'both', answered: false, pickedId: null, hidden: [], context: true, peeling: false, command, mode: 'name', clarity: .7, only: false, highlightIds: [], zoom: 'target', zoomScale: scaleOf(state.stage), lesson: {seed: questionKey, apart: false}, focus: FOCUS}}
        onReady={(key, value) => setReadiness({key, ready: value})} onProgress={(loaded, total) => setLoad({loaded, total})} onError={setError} onPick={() => {}} onMessage={() => {}}/>
      <div className="quiz-stage-caption"><span>{region.label} · 第 {index + 1} / {questions.length} 題</span></div>
      {!ready && !error && <div className="quiz-loading" role="status"><span className="quiz-spinner"/><strong>載入這一題的模型</strong><small>{load.loaded} / {load.total || '…'}</small></div>}
      {error && <div className="quiz-model-error" role="alert"><strong>這一題的模型沒有載入</strong><p>{error}</p><button data-slot="quiz-button" className="quiz-primary" onClick={() => {setError(''); setReadiness({key: '', ready: false}); setSceneRetry(n => n + 1);}}>重新載入模型</button></div>}
    </section>
    <aside className="quiz-question-card" aria-label="拉近猜作答">
      <div className="quiz-question-heading"><span className="quiz-kicker">ZOOM GUESS · 拉近猜</span><span className="zoom-stage" data-stage={state.stage}>目前：{stage.zh}（答對 {stage.points} 分）</span></div>
      {!state.done ? <>
        <h1 className="quiz-question-title">這是哪一個構造？</h1>
        <form onSubmit={e => {e.preventDefault(); submit();}}><input ref={input} className="quiz-answer-input" value={typed} onChange={e => setTyped(e.target.value)} placeholder="寫出名稱（中文或英文）" aria-label="答案" disabled={!ready}/>
          <TypoToggle/>
          <div className="quiz-summary-actions"><button type="submit" data-slot="quiz-button" className="quiz-primary" disabled={!ready || !typed.trim()}>送出答案 <Check size={16}/></button>
            <button type="button" data-slot="quiz-button" className="quiz-secondary" disabled={!ready || !canZoomOut(state)} data-action="zoom-out" onClick={() => back(zoomOut(state))}>再拉遠 <Maximize2 size={16}/></button>
            <button type="button" data-slot="quiz-button" className="quiz-quiet" disabled={!ready} onClick={() => {back(giveUp(state));}}>放棄這題 <X size={16}/></button></div></form>
        {note && <p className="quiz-note" role="status">{note}</p>}
      </> : <>
        <h1 className="quiz-question-title">{state.points > 0 ? `答對了！${state.points} 分` : '這題 0 分'}</h1>
        {slip && <div className="quiz-compare zoom-spelling"><div><span>你的答案</span><b>{slip.mine}</b></div><div><span>正確拼法</span><b>{slip.spelling}</b></div></div>}
        <AnswerCard structure={target!}/>
        <button data-slot="quiz-button" className="quiz-primary" data-action="next" onClick={nextQuestion}>{index + 1 >= questions.length ? '看成績' : '下一題'} <ArrowRight size={16}/></button>
      </>}
    </aside>
  </div>;
}
void MAX_ZOOM_POINTS;
