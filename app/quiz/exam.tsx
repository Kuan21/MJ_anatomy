import {useSiteNames} from './site-names';
import {useEffect, useMemo, useRef, useState} from 'react';
import {AlertCircle, ArrowLeft, ArrowRight, Bell, BellOff, Check, Target, X} from 'lucide-react';
import {FOCUS_COUNT_EXAM, QUIZ_CATEGORIES, QUIZ_REGIONS, categoryOf, learnHashOf, type QuizCatalogue, type QuizRegionId, type QuizStructure} from './catalogue';
import {ModeNav} from './mode-nav';
import {addHistory} from '../study-records/store';
import {CategoryPicker, ExtendedToggle, RegionPicker, toggleRegionIn, toggleSectionIn} from './setup-parts';
import {EXAM_DEFAULTS, EXAM_LIMITS, clock, loadExamSetup, saveExamSetup, remainingSeconds, withSide, type ExamSetup} from './exam-setup';
import {composeExam, difficultyMap, examEligible, needsSide, onePerPair, type Difficulty, type ExamQuestion} from './exam-difficulty';
import {settingsFor} from './setup';
import {namingPool} from './level2';
import {judgeName, relationOf} from './naming';
import {addMistakes, scopeOf} from './mistakes';
import {QuizScene} from './parts';
import {HandCompare, HandwritingPad, WritingSwitch, GRADE_LABEL, InkThumb, useWritingMode, type PadHandle} from './handwriting-ui';
import {boardHint, boardLines, formatScore, gradeScore, saveInk, type HandGrade} from './handwriting';
import {fetchCatalogue, useCatalogues} from './use-catalogue';
import {bell, tick, ticksBetween, unlock} from './exam-sound';
import {CHALLENGES, challengeOf, loadBest, recordBest, type BestScore} from './exam-challenge';
import {dayKey} from './lesson-progress';
import {sumExtGroupCounts} from './ext-group-counts';
import {isGroupedRegion} from './extended-groups';
import {preloadQuestions, type QuizView} from './viewer';
import './quiz.css';

interface Station {/** Handwritten: `ink` is the picture, `grade` the student's own grade given after the exam. */ hand?: boolean; ink?: Blob | null; grade?: HandGrade; question: ExamQuestion; typed: string; side: 'left' | 'right' | null; result: 'correct' | 'close' | 'wrong' | 'blank'; /** a slip of one letter credited as correct: the correct spelling shown in the review */ spelling?: string; seconds: number; /** The direction the station was asked from (from the model towards the camera, after any 換角度): the result page shows the station again from it. */ angle?: [number, number, number]}
const TIER: Record<Difficulty, string> = {easy: '簡單', medium: '中等', hard: '困難'};
type Phase = 'setup' | 'loading' | 'running' | 'grading' | 'result';
/** Score of a station: a handwritten partly-right one is half a point. */
const stationScore = (st: Station) => st.result === 'correct' ? 1 : st.hand && st.grade === 'partial' ? .5 : 0;
/** Decoded bytes of model data the exam keeps in memory before it starts (about 140 MB); a longer exam brings the stations beyond this in while the earlier ones are answered. */
const PRELOAD_LIMIT = 140 * 1024 * 1024;
/** A station draws the structure under the needle, the bones and the structures nearest to it; the far faint structures are not loaded or drawn (nothing is picked in the exam). */
const EXAM_FOCUS = {count: FOCUS_COUNT_EXAM};

/** 模擬考試: the hardest mode. Needle on a structure, name it (and the side) before the clock runs out; stations are shuffled over every chosen region, there is no hint, no feedback and no way back; the result comes at the end. */
export default function ExamPage() {
  const [phase, setPhase] = useState<Phase>('setup'), [setup, setSetup] = useState<ExamSetup>(() => loadExamSetup()), [open, setOpen] = useState<string[]>([]);
  const [catalogues, setCatalogues] = useState<Partial<Record<QuizRegionId, QuizCatalogue>>>({}), [questions, setQuestions] = useState<ExamQuestion[]>([]), [reserve, setReserve] = useState<ExamQuestion[]>([]), [stations, setStations] = useState<Station[]>([]);
  const [challenge, setChallenge] = useState<{zh: string; best: BestScore | null; record: boolean; unsaved: boolean} | null>(null), [prep, setPrep] = useState({done: 0, total: 0}), [problem, setProblem] = useState(''), [seconds, setSeconds] = useState(EXAM_DEFAULTS.seconds), [elapsed, setElapsed] = useState(0);
  useEffect(() => {document.title = '模擬考試 · MJ Anatomy';}, []);
  useEffect(() => {saveExamSetup(setup);}, [setup]);
  const chosen = Object.keys(setup.regions) as QuizRegionId[];
  const update = (patch: Partial<ExamSetup>) => setSetup(s => ({...s, ...patch}));
  // the groups of the extended range that hold no question in the chosen regions are not listed (the same counts as in Learn and Quiz)
  const extChosen = chosen.filter(isGroupedRegion), {loaded: extLoaded} = useCatalogues(extChosen);

  const begin = async () => {
    unlock(); // the browser lets the page make sound only after a click: the start button is that click
    setProblem(''); setPhase('loading');
    try {
      const loaded: Partial<Record<QuizRegionId, QuizCatalogue>> = {};
      await Promise.all(chosen.map(async id => {loaded[id] = await fetchCatalogue(id);}));
      const pool: ExamQuestion[] = [];
      for (const id of chosen) {
        const cat = loaded[id]!, levels = difficultyMap(cat, id), mine = {...setup, level: 3 as const, side: 'both' as const, scope: 'all' as const, /* 「延伸範圍」 as one switch (settings.extended, see questionPool) is never on here; the head and neck groups (extendedGroups) are the only extended structures the exam can add, all off by default */ extended: false, extendedGroups: setup.extendedGroups, language: 'any' as const, needSide: true};
        for (const s of namingPool(cat, settingsFor(mine as never, id)).filter(examEligible)) pool.push({region: id, structure: s, difficulty: levels.get(s.id) ?? 'medium'});
      }
      if (!pool.length) {setProblem('選定的範圍沒有可出的題目，請調整區域或內容類型。'); setPhase('setup'); return;}
      // one side of every left–right pair (RG-13): the exam never asks both sides of a pair, and a spare station is never the other side of one that is in the exam
      const single = onePerPair(pool), drawn = composeExam(single, setup.count);
      // spare stations for the ones whose needle cannot be placed by the rules (app/quiz/needle.ts): same region and difficulty first
      const used = new Set(drawn.map(q => `${q.region}:${q.structure.id}`)); setReserve(single.filter(q => !used.has(`${q.region}:${q.structure.id}`)));
      // Everything the stations need is loaded into memory before the first station, so no station waits for a model and the clock never runs while loading (the data stays in memory for the whole exam).
      setPrep({done: 0, total: 0});
      const report = await preloadQuestions(drawn.map(q => ({catalogue: loaded[q.region]!, target: q.structure, section: 'all' as const, side: 'both' as const, focus: EXAM_FOCUS})), {limitBytes: PRELOAD_LIMIT, onProgress: (done, total) => setPrep({done, total})});
      void report;
      setCatalogues(loaded); setQuestions(drawn); setStations([]); setSeconds(setup.seconds); setElapsed(0); setPhase('running');
    } catch { setProblem('題庫未能載入，請重試。'); setPhase('setup'); }
  };
  /** The exam is over: handwritten answers are graded by the student first (all at once, with the correct answers), then the result. */
  const finish = (all: Station[], spent: number) => {
    setElapsed(spent);
    if (all.some(st => st.hand && st.ink)) {setStations(all); setPhase('grading'); return;}
    settle(all, spent);
  };
  const settle = (all: Station[], spent: number = elapsed) => {
    for (const st of all) {
      if (st.hand && st.ink) void saveInk(scopeOf(st.question.region, 3), st.question.structure.id, st.ink);
      const scope = scopeOf(st.question.region, 3), ok = st.result === 'correct';
      addMistakes(scope, ok ? [] : [st.question.structure.id], ok ? [st.question.structure.id] : []);
    }
    setStations(all); setPhase('result');
    // set up as one of the timed challenges: the score is compared with the best of that round on this device
    const round = challengeOf(all.length, setup.seconds), score = all.reduce((n, st) => n + stationScore(st), 0);
    setChallenge(round ? {zh: round.zh, ...recordBest(round.id, score, all.length, dayKey())} : null);
    // the result goes into the history of 學習記錄 (kept in this browser only)
    addHistory({kind: 'exam', scope: [...new Set(all.map(st => QUIZ_REGIONS[st.question.region].label))].join('、'), count: all.length, score: all.reduce((n, st) => n + stationScore(st), 0), seconds: Math.round(spent)});
  };

  if (phase === 'grading') return <ExamGrading stations={stations} onDone={settle}/>;
  if (phase === 'running') return <ExamRun catalogues={catalogues} questions={questions} reserve={reserve} seconds={seconds} sound={setup.sound !== false} onFinish={finish} onQuit={() => setPhase('setup')}/>;
  if (phase === 'result') return <ExamResult catalogues={catalogues} stations={stations} planned={questions.length} elapsed={elapsed} seconds={seconds} challenge={challenge} onAgain={() => void begin()} onSetup={() => setPhase('setup')}/>;
  return <main className="quiz-app quiz-setup-page exam-setup-page" lang="zh-Hant">
    <header className="quiz-header">
      <a className="quiz-back" href="#/" aria-label="返回圖譜"><ArrowLeft size={18}/><span>返回圖譜</span></a>
      <ModeNav current="exam"/>
      <span className="quiz-header-tag">倒數計時</span>
    </header>
    <div className="quiz-setup-content quiz-setup-wide">
      <section className="quiz-intro quiz-intro-wide">
        <div className="quiz-kicker"><Target size={15}/> MOCK EXAM</div>
        <h1 tabIndex={-1}>模擬考試</h1>
        <p className="quiz-scope">想先準備？到<a href="#/learn">學習</a>走關卡，或用 <a href="#/quiz">Quiz</a> 自選範圍檢測。</p>
      </section>
      <div className="quiz-setup-split">
        <div className="quiz-setup-options" aria-label="考試設定">
        <div className="exam-intro-text">
          <p>每一站在 3D 模型上插著一根針，指住一個構造，要在時間內寫出它的名稱（中文或英文都可以），左右成對的構造要連左右一起答對。</p>
          <ul className="exam-rules">
            <li>題目順序完全打散，不依區域分段，也不能回上一站。</li>
            <li>簡單的與偏僻的構造隨機混合；要分清神經、血管與肌腱。</li>
            <li>沒有提示、沒有即時對錯，考完才一次出結果。</li>
            <li>每站倒數從模型載入完成後才開始計時；時間到會自動交出目前寫的答案，進入下一站。</li>
          </ul>
        </div>
        <fieldset className="exam-challenges"><legend>計時挑戰 <small>一鍵設好題數與每站秒數，最佳成績會記在這個瀏覽器</small></legend>
          <div className="exam-challenge-row">{CHALLENGES.map(c => {const best = loadBest(c.id), on = setup.count === c.count && setup.seconds === c.seconds; return <button key={c.id} type="button" data-slot="quiz-button" className="quiz-secondary exam-challenge" data-challenge={c.id} aria-pressed={on} onClick={() => update({count: c.count, seconds: c.seconds})}><b>{c.zh}</b><small>{c.count} 站 × {c.seconds} 秒</small><em>{best ? `最佳 ${formatScore(best.score)} / ${best.total}` : '尚無成績'}</em></button>;})}</div>
        </fieldset>
        <fieldset><legend>內容類型 <small>預設全部</small></legend>
          <CategoryPicker value={setup.categories} onChange={categories => update({categories})} count={() => null}/>
        </fieldset>
        </div>
      <section className="quiz-setup-card quiz-setup-scopecard" aria-label="設定模擬考試">
        <div className="quiz-setup-scope">
        <fieldset><legend>範圍 <small>可多選區域與區段；選了整區，區內所有構造都在題庫裡</small></legend>
          <RegionPicker regions={setup.regions} open={open} setOpen={setOpen} onRegion={id => update({regions: toggleRegionIn(setup.regions, id)})} onSection={(id, sec) => update({regions: toggleSectionIn(setup.regions, id, sec)})}/>
        </fieldset>
        {problem && <div className="quiz-error" role="alert">{problem}</div>}
        </div>
        <ExtendedToggle regions={chosen} checked={false} onChange={() => undefined} groups={setup.extendedGroups} onGroups={extendedGroups => update({extendedGroups})} counts={sumExtGroupCounts(extChosen.map(id => extLoaded[id]))} groupsOnly/>
        <p className="setup-extended-note">模擬考試只出預設範圍的構造；頭、頸另可個別加入延伸範圍的分組（預設全關）。</p>
        <label className="quiz-context-toggle setup-extended exam-sound-setting"><input type="checkbox" checked={setup.sound !== false} onChange={e => update({sound: e.target.checked})}/><span>提示音<small>最後 5 秒每秒一聲滴答，時間到響一聲鐘；考完響三聲。考試中也能隨時關閉</small></span></label>
        <div className="quiz-start-row"><div className="exam-start-fields"><label className="exam-field"><span>題數（站數）</span><input className="exam-number" type="number" inputMode="numeric" min={EXAM_LIMITS.count[0]} max={EXAM_LIMITS.count[1]} value={setup.count} aria-label="題數" onChange={e => update({count: Math.round(Number(e.target.value)) || 0})} onBlur={() => update({count: Math.min(EXAM_LIMITS.count[1], Math.max(EXAM_LIMITS.count[0], setup.count || EXAM_DEFAULTS.count))})}/><small className="exam-hint">預設 {EXAM_DEFAULTS.count} 題</small></label><label className="exam-field"><span>每題秒數</span><input className="exam-number" type="number" inputMode="numeric" min={EXAM_LIMITS.seconds[0]} max={EXAM_LIMITS.seconds[1]} value={setup.seconds} aria-label="每題秒數" onChange={e => update({seconds: Math.round(Number(e.target.value)) || 0})} onBlur={() => update({seconds: Math.min(EXAM_LIMITS.seconds[1], Math.max(EXAM_LIMITS.seconds[0], setup.seconds || EXAM_DEFAULTS.seconds))})}/><small className="exam-hint">預設 {EXAM_DEFAULTS.seconds} 秒</small></label><label className="quiz-context-toggle setup-remember exam-remember"><input type="checkbox" checked={setup.remember} onChange={e => update({remember: e.target.checked})}/>記住這次的設定</label></div><div className="quiz-start-text">
          <p className="quiz-pool-note" role="status">{chosen.length ? `已選 ${chosen.length} 個區域，共 ${setup.count} 題，每題 ${setup.seconds} 秒（約 ${clock(setup.count * setup.seconds)}）` : '請先選擇至少一個區域。'}</p>
        </div>
          <button data-slot="quiz-button" className="quiz-primary" disabled={!chosen.length || !setup.categories.length || phase === 'loading'} onClick={() => void begin()}>{phase === 'loading' ? (prep.total ? `準備考試 ${prep.done} / ${prep.total}` : '正在準備題庫…') : '開始考試'} <ArrowRight size={18}/></button></div>
      </section>
      </div>
    </div>
  </main>;
}

function ExamRun({catalogues, questions: planned, reserve, seconds, sound: soundOn, onFinish, onQuit}: {sound: boolean; catalogues: Partial<Record<QuizRegionId, QuizCatalogue>>; questions: ExamQuestion[]; reserve: ExamQuestion[]; seconds: number; onFinish: (s: Station[], spent: number) => void; onQuit: () => void}) {
  useSiteNames();
  const [index, setIndex] = useState(0), [typed, setTyped] = useState(''), [side, setSide] = useState<'left' | 'right' | null>(null), [left, setLeft] = useState(seconds), [sound, setSound] = useState(soundOn);
  const soundNow = useRef(sound); soundNow.current = sound;
  const lastStation = useRef(false);
  const [readiness, setReadiness] = useState({key: '', ready: false}), [load, setLoad] = useState({loaded: 0, total: 0}), [error, setError] = useState(''), [sceneRetry, setSceneRetry] = useState(0);
  const [command, setCommand] = useState<{id: number; view: QuizView}>({id: 0, view: 'front'}), [message, setMessage] = useState(''), [slow, setSlow] = useState(false);
  const angle = useRef<{key: string; direction: [number, number, number]} | null>(null), done = useRef<Station[]>([]), startedAt = useRef(0), runStart = useRef(performance.now()), submitted = useRef(false), input = useRef<HTMLInputElement>(null);
  const [questions, setQuestions] = useState(planned), spare = useRef([...reserve]), swaps = useRef(0);
  lastStation.current = index + 1 >= questions.length;
  const question = questions[index], target = question.structure, catalogue = catalogues[question.region]!;
  const questionKey = `${index}:${target.id}`, ready = readiness.key === questionKey && readiness.ready && !error;
  const paired = needsSide(target), category = QUIZ_CATEGORIES.find(c => c.id === categoryOf(target));
  const related = useMemo(() => catalogue.structures.filter(s => s.id !== target.id && s.system === target.system && relationOf(s, target)), [catalogue, target]);
  const latest = useRef({typed, side}); latest.current = {typed, side};
  const [writing, setWriting] = useWritingMode(), pad = useRef<PadHandle>(null), handwriting = writing === 'handwriting';

  /** The needle of this station could not be placed by the rules (tip clear of other structures, not at a fork): another station of the same region and difficulty takes its place. */
  const swapStation = (key: string) => {
    if (key !== questionKey || swaps.current >= 40) return;
    const at = spare.current.findIndex(q => q.region === question.region && q.difficulty === question.difficulty) >= 0 ? spare.current.findIndex(q => q.region === question.region && q.difficulty === question.difficulty) : spare.current.findIndex(q => q.region === question.region);
    if (at < 0) return;
    const [next] = spare.current.splice(at, 1); swaps.current += 1;
    setQuestions(list => list.map((q, i) => i === index ? next : q));
  };
  const submit = async () => {
    if (submitted.current) return;
    submitted.current = true;
    // a handwritten answer is kept as a picture and graded by the student after the exam; no verdict is made here
    const ink = handwriting ? await pad.current?.toBlob() ?? null : null;
    const {typed: text0, side: chosenSide} = latest.current, text = handwriting ? '' : text0, answer = withSide(text, paired ? chosenSide : null);
    const spent = startedAt.current ? (performance.now() - startedAt.current) / 1000 : 0;
    const verdict: {result: 'correct' | 'close' | 'wrong'; typo?: boolean; best?: string} = answer && !handwriting ? judgeName(answer, target, {language: 'any', needSide: paired, typo: true}, related, Object.values(catalogue.structures)) : {result: 'wrong'};
    const station: Station = {question, typed: text.trim(), side: paired ? chosenSide : null, ...(handwriting ? {hand: true, ink} : {}), result: handwriting ? (ink ? 'wrong' : 'blank') : !text.trim() ? 'blank' : verdict.result, ...(verdict.typo ? {spelling: verdict.best} : {}), seconds: Math.min(seconds, Math.round(spent)), angle: angle.current?.key === questionKey ? angle.current.direction : undefined};
    done.current = [...done.current, station];
    if (index + 1 >= questions.length) {if (soundNow.current) bell(3); onFinish(done.current, (performance.now() - runStart.current) / 1000);}
    else {setIndex(index + 1); setTyped(''); setSide(null); setLeft(seconds); setMessage(''); setError(''); startedAt.current = 0;}
  };
  const submitRef = useRef(submit); submitRef.current = submit;
  useEffect(() => {submitted.current = false;}, [index]);
  // the clock starts when the model of this station is in place, so loading never costs time
  useEffect(() => {
    if (!ready) return;
    startedAt.current = performance.now(); setLeft(seconds); input.current?.focus();
    let before = seconds;
    const timer = window.setInterval(() => {
      const remaining = remainingSeconds(startedAt.current, performance.now(), seconds);
      setLeft(remaining);
      // the last 5 seconds tick once each; time up rings the bell (the sound can be switched off at the top of the page)
      if (soundNow.current) for (const s of ticksBetween(before, remaining)) tick(s);
      before = remaining;
      if (remaining <= 0) {window.clearInterval(timer); if (soundNow.current && !lastStation.current) bell(1); void submitRef.current();}
    }, 200);
    return () => window.clearInterval(timer);
  }, [ready, questionKey, seconds]);
  // the cover only appears when a station really waits (a model that is already in memory shows at once)
  useEffect(() => {setSlow(false); const t = window.setTimeout(() => setSlow(true), 600); return () => window.clearTimeout(t);}, [questionKey]);
  const quit = () => {if (window.confirm('離開考試？目前的作答不會計分。')) onQuit();};
  const urgent = left <= 5;

  return <main className="quiz-app exam-app" lang="zh-Hant" data-index={index}>
    <header className="quiz-header">
      <span className="quiz-brand exam-brand">模擬考試</span>
      <span className="exam-station" aria-live="polite">第 {index + 1} / {questions.length} 站</span>
      <button data-slot="quiz-button" className="quiz-quiet exam-sound" aria-pressed={sound} aria-label={sound ? '提示音：開（點一下關閉）' : '提示音：關（點一下開啟）'} onClick={() => setSound(on => !on)}>{sound ? <Bell size={16}/> : <BellOff size={16}/>} 提示音{sound ? '開' : '關'}</button>
      <button data-slot="quiz-button" className="quiz-quiet" onClick={quit}>離開 <X size={16}/></button>
    </header>
    <div className={`quiz-play-layout is-naming is-exam${handwriting ? ' is-hand' : ''}`}>
      <section className="quiz-stage" aria-label="3D 模型，針指住的構造是題目">
        <QuizScene key={`${question.region}:${sceneRetry}`} catalogue={catalogue} view={{key: questionKey, target, section: 'all', side: 'both', answered: false, pickedId: null, hidden: [], context: true, peeling: false, command, mode: 'name', clarity: .7, only: false, highlightIds: [], pin: true, focus: EXAM_FOCUS, next: questions[index + 1] && catalogues[questions[index + 1].region] ? {catalogue: catalogues[questions[index + 1].region]!, target: questions[index + 1].structure, focus: EXAM_FOCUS} : undefined}}
          onReady={(key, value) => setReadiness({key, ready: value})} onDirection={(key, direction) => {angle.current = {key, direction};}} onNeedle={(key, ok) => {if (!ok) swapStation(key);}} onProgress={(loaded, total) => setLoad({loaded, total})} onError={setError} onPick={() => {}} onMessage={setMessage}/>
        <div className="quiz-stage-caption"><span>紅色的針指住的構造是哪一個？</span></div>
        <div className="quiz-view-buttons" aria-label="模型視角"><button data-slot="quiz-button" onClick={() => setCommand(c => ({id: c.id + 1, view: 'random'}))}>換角度</button></div>
        {!ready && !error && slow && <div className="quiz-loading" role="status"><span className="quiz-spinner"/><strong>載入這一站的模型</strong><small>倒數尚未開始 · {load.loaded} / {load.total || '…'}</small></div>}
        {error && <div className="quiz-model-error" role="alert"><strong>這一站的模型沒有載入</strong><p>{error}</p><button data-slot="quiz-button" className="quiz-primary" onClick={() => {setError(''); setReadiness({key: '', ready: false}); setSceneRetry(n => n + 1);}}>重新載入模型</button></div>}
        <div className="quiz-stage-hint">拖曳旋轉 · 滾輪／雙指縮放 · {message || '看針的位置作答'}</div>
      </section>
      <aside className="quiz-question-card" aria-label="考試作答">
        <div className={`exam-clock ${urgent && ready ? 'is-urgent' : ''}`} role="timer" aria-live="off"><b>{ready ? clock(left) : '--:--'}</b><span>{ready ? '剩餘時間' : '等待載入'}</span></div>
        <progress className="quiz-progress" value={ready ? Math.max(0, left) : seconds} max={seconds} aria-label="本站剩餘時間"/>
        <div className="quiz-question-heading"><span className="quiz-kicker">NAME IT · 寫出名稱</span><span className="quiz-system-label" style={{borderColor: category?.color}}>{category?.label}</span></div>
        <form className="quiz-name-form" onSubmit={e => {e.preventDefault(); if (ready) void submit();}}>
          <h1 className="quiz-target quiz-target-hidden" tabIndex={-1}>針指住的是什麼構造？</h1>
          {handwriting
            ? <HandwritingPad key={index} ref={pad} lines={boardLines('any', false)} hint={boardHint('any', paired)} disabled={!ready}/>
            : <>
          <label htmlFor="exam-typed">名稱<small>中文或英文皆可{paired ? '，並選擇左右' : ''}</small></label>
          <input id="exam-typed" ref={input} className="quiz-name-input" value={typed} onChange={e => setTyped(e.target.value)} autoComplete="off" autoCapitalize="off" spellCheck={false} placeholder="輸入名稱" disabled={!ready}/></>}
          {paired && <div className="exam-side" role="group" aria-label="左右"><button type="button" data-slot="quiz-button" aria-pressed={side === 'left'} disabled={!ready} onClick={() => setSide('left')}>左 Left</button><button type="button" data-slot="quiz-button" aria-pressed={side === 'right'} disabled={!ready} onClick={() => setSide('right')}>右 Right</button></div>}
          <div className="quiz-name-actions"><button type="submit" data-slot="quiz-button" className="quiz-primary" disabled={!ready}>{index + 1 >= questions.length ? '交卷' : '送出，下一站'}<ArrowRight size={16}/></button></div>
          <WritingSwitch mode={writing} onChange={setWriting} disabled={!ready}/>
          <p className="exam-note">交出後不能回上一站，也不會顯示對錯。{handwriting && '手寫的答案在考完後一次對答案、自己評分。'}</p>
        </form>
      </aside>
    </div>
  </main>;
}

function ExamResult({catalogues, stations, planned, elapsed, seconds, challenge, onAgain, onSetup}: {challenge: {zh: string; best: BestScore | null; record: boolean; unsaved: boolean} | null; catalogues: Partial<Record<QuizRegionId, QuizCatalogue>>; stations: Station[]; planned: number; elapsed: number; seconds: number; onAgain: () => void; onSetup: () => void}) {
  const correct = stations.reduce((n, st) => n + stationScore(st), 0), byRegion = new Map<QuizRegionId, Station[]>();
  for (const st of stations) byRegion.set(st.question.region, [...(byRegion.get(st.question.region) ?? []), st]);
  const wrong = (st: Station) => st.result !== 'correct';
  // the station shown again from the direction it was asked from (one at a time: each is a 3D scene)
  const [open, setOpen] = useState<number | null>(null), [reviewReady, setReviewReady] = useState({key: '', ready: false}), [reviewError, setReviewError] = useState('');
  return <main className="quiz-app exam-result" lang="zh-Hant">
    <header className="quiz-header"><a className="quiz-back" href="#/"><ArrowLeft size={18}/><span>返回圖譜</span></a><ModeNav current="exam"/><span className="quiz-header-tag">成績</span></header>
    <section className="quiz-summary exam-summary" aria-label="考試成績">
      <span className="quiz-kicker">EXAM RESULT</span><h1 tabIndex={-1}>考試結束</h1>
      <div className="quiz-result-score"><strong>{formatScore(correct)}</strong><span>/ {planned}<small>答對題數（{planned ? Math.round(correct / planned * 100) : 0}%）· 用時 {clock(elapsed)}（每題限時 {seconds} 秒）</small></span></div>
      {challenge && <p className="exam-challenge-result" role="status" data-record={challenge.record ? 'true' : 'false'}><b>{challenge.zh}</b>{challenge.record ? ` 新紀錄！${formatScore(correct)} / ${planned}` : challenge.unsaved ? ` 這次 ${formatScore(correct)} / ${planned}，成績未能儲存（瀏覽器不允許儲存或空間已滿）` : challenge.best ? ` 最佳成績：${formatScore(challenge.best.score)} / ${challenge.best.total}（這次 ${formatScore(correct)} / ${planned}）` : ' 還沒有最佳成績，答對才會記錄'}</p>}
      <div className="run-regions">{[...byRegion.entries()].map(([id, list]) => {
        const bad = list.filter(wrong);
        return <div key={id} className="run-region" data-region={id}><div className="run-region-head"><b>{QUIZ_REGIONS[id].label}</b><span>答對 {formatScore(list.reduce((n, st) => n + stationScore(st), 0))} / {list.length}</span></div>
          {bad.length > 0 && <a className="quiz-secondary quiz-link-button" href={learnHashOf(id)}>回去學習：{QUIZ_REGIONS[id].label}學習地圖</a>}</div>;
      })}</div>
      <div className="quiz-summary-actions"><button data-slot="quiz-button" className="quiz-primary" onClick={onAgain}>再考一次（重新抽題）</button><button data-slot="quiz-button" className="quiz-secondary" onClick={onSetup}>重新設定</button></div>
      <div className="quiz-review-list"><h2>每一站<small>你的答案與正確答案</small></h2>
        {stations.map((st, i) => {
          const s: QuizStructure = st.question.structure, label = st.hand && st.grade ? GRADE_LABEL[st.grade] : {correct: '答對', close: '接近', wrong: '答錯', blank: '未作答'}[st.result];
          const mine = [st.side ? (st.side === 'left' ? '左' : '右') : '', st.hand ? (st.ink ? '（手寫，見下方）' : '') : st.typed].filter(Boolean).join(' ') || '（空白）';
          const catalogue = catalogues[st.question.region], reviewKey = `review:${i}:${s.id}`, showing = open === i && !!st.angle && !!catalogue;
          return <div key={i} className="exam-station-item">
            <div className={`quiz-review-item exam-station-row is-${st.result === 'correct' ? 'correct' : st.result === 'close' ? 'close' : 'wrong'}`}>
              <span className="quiz-review-dot"/>
              <div><b>{i + 1}. <span className="bn-en" lang="en">{s.name}</span> {s.chinese && <small className="bn-zh" lang="zh-Hant">{s.chinese}</small>} <em>{label}</em></b>
                <p>你的答案：{mine}{st.spelling && <> · <b>正確拼法：{st.spelling}</b></>} · {QUIZ_REGIONS[st.question.region].label} · {TIER[st.question.difficulty]} · {st.seconds} 秒</p>{st.hand && <InkThumb blob={st.ink}/>}
                {st.angle && catalogue && <button data-slot="quiz-button" className="quiz-quiet exam-review-angle" aria-expanded={showing} onClick={() => {setOpen(showing ? null : i); setReviewReady({key: '', ready: false}); setReviewError('');}}>{showing ? '收起角度' : '重看出題角度'}</button>}</div>
              {st.result === 'correct' ? <Check size={16}/> : <AlertCircle size={16}/>}
            </div>
            {showing && <div className="exam-review-stage" role="group" aria-label={`第 ${i + 1} 站出題時的畫面`}>
              <QuizScene key={reviewKey} catalogue={catalogue!} view={{key: reviewKey, target: s, section: 'all', side: 'both', answered: false, pickedId: null, hidden: [], context: true, peeling: false, command: {id: 1, view: 'direction', direction: st.angle}, mode: 'name', clarity: .7, only: false, highlightIds: [], pin: true, focus: EXAM_FOCUS}}
                onReady={(key, value) => setReviewReady({key, ready: value})} onProgress={() => {}} onError={setReviewError} onPick={() => {}} onMessage={() => {}}/>
              <p className="exam-review-caption">{reviewError || (reviewReady.key === reviewKey && reviewReady.ready ? `紅色的針指住的是：${s.name}${s.chinese ? `（${s.chinese}）` : ''}` : '載入這一站的模型…')}</p>
            </div>}
          </div>;
        })}
      </div>
    </section>
  </main>;
}

/** After the exam: every handwritten answer next to the correct answer, one card at a time; the student grades each (keys 1, 2, 3), can go back one card, and the total follows. */
function ExamGrading({stations, onDone}: {stations: Station[]; onDone: (all: Station[]) => void}) {
  const cards = useMemo(() => stations.map((st, i) => st.hand && st.ink ? i : -1).filter(i => i >= 0), [stations]);
  const [cursor, setCursor] = useState(0), [grades, setGrades] = useState<Record<number, Exclude<HandGrade, 'unknown'>>>({});
  const at = cards[cursor], st = stations[at], s = st.question.structure;
  const grade = (g: Exclude<HandGrade, 'unknown'>) => {
    const next = {...grades, [at]: g}; setGrades(next);
    if (cursor + 1 < cards.length) {setCursor(cursor + 1); return;}
    onDone(stations.map((x, i) => x.hand && x.ink ? {...x, grade: next[i], result: next[i] === 'correct' ? 'correct' as const : next[i] === 'partial' ? 'close' as const : 'wrong' as const} : x));
  };
  return <main className="quiz-app exam-app exam-grading" lang="zh-Hant">
    <header className="quiz-header"><span className="quiz-brand exam-brand">模擬考試</span><span className="exam-station" aria-live="polite">對答案 {cursor + 1} / {cards.length}</span></header>
    <section className="quiz-summary exam-summary" aria-label="手寫對答案">
      <span className="quiz-kicker">CHECK YOUR ANSWERS · 對答案</span>
      <h1 tabIndex={-1}>第 {at + 1} 站<small>{QUIZ_REGIONS[st.question.region].label}{st.side ? ` · 你選的左右：${st.side === 'left' ? '左' : '右'}` : ''}</small></h1>
      <progress className="quiz-progress" value={cursor} max={cards.length} aria-label="已評分張數"/>
      <HandCompare key={at} target={s} mine={st.ink ?? null} onGrade={grade} onPrevious={() => setCursor(Math.max(0, cursor - 1))} canPrevious={cursor > 0}/>
    </section>
  </main>;
}
