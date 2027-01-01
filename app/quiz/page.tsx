import {namePlaceholder} from './name-example';
import {parseCatalogue} from './use-catalogue';
import {ORGAN_IDS} from '../organ/organ-ids';
import {useEffect, useMemo, useRef, useState} from 'react';
import {AlertCircle, ArrowLeft, ArrowRight, Check, CheckCircle2, ChevronRight, Eye, Layers, Maximize2, Pencil, RotateCcw, Shuffle, Target, Trash2, X, XCircle} from 'lucide-react';
import {fetchModelBuffer} from '../model-download';
import {EXTENDED_NOTE, QUIZ_CATEGORIES, isRightPick, categoryOf, QUIZ_REGIONS, QUIZ_SYSTEMS, learnHashOf, questionPool, type QuizCatalogue, type QuizCategory, type QuizRegionId, type QuizSettings, type QuizStructure} from './catalogue';
import {createSession, recordAnswer, recordHand, recordLetters, recordTyped, retryMistakes, sessionOf, type QuizSession} from './engine';
import {LettersAnswered, LettersBurst, LettersPractice, LettersSwitch, useKeyboardFit, useLetterSettings, type LettersFinish} from './letters-ui';
import {HandAnswered, HandCompare, HandwritingPad, WritingSwitch, GRADE_LABEL, useWritingMode, type PadHandle} from './handwriting-ui';
import {boardHint, boardLines, latestInk, saveInk, scoreOf, type HandGrade} from './handwriting';
import {acceptedNames, judgeName, preferredName, relationOf, type AnswerLanguage} from './naming';
import {namingPool, neighbours} from './level2';
import {extGroupCounts} from './ext-group-counts';
import {useAutoZoom} from './auto-zoom';
import {addMistakes, clearMistakes, loadMistakes, migrateMistakes, scopeOf} from './mistakes';
import {QuizScene, Name, AnswerCard, NameFeedback} from './parts';
import {ModeNav} from './mode-nav';
import {settingsFor, type QuizPlan} from './setup';
import {ExtendedToggle} from './setup-parts';
export interface BlockResult {region: QuizRegionId; total: number; answered: number; correct: number; wrongIds: string[]; names: Record<string, {name: string; chinese?: string}>; /** 逐字練習: names answered that way, their wrong letters and hints. */ letters?: {questions: number; wrong: number; hints: number}}
import {neighbourShade, type QuizView} from './viewer';
import './quiz.css';
import './stage-quiz.css';

const ALL_CATEGORIES = QUIZ_CATEGORIES.map(c => c.id);
const defaults: QuizSettings = {section: 'all', systems: ['skeletal', 'muscular', 'nervous', 'arterial', 'venous'], categories: ALL_CATEGORIES, side: 'right', scope: 'all', count: 10};
const LEVEL3_COUNTS = [5, 10, 20];

/** `plan` (from the Quiz setup screen) makes this one block of a longer run: the setup is skipped, the questions are drawn from the plan, and `onBlockDone` receives the block's result. */
export interface BlockProps {plan: QuizPlan; count: number; index: number; blocks: number; nextLabel?: string; onBlockDone: (result: BlockResult, finishAll: boolean) => void}
export default function RegionQuiz({region: regionId = 'lower-limb', block}: {region?: QuizRegionId; block?: BlockProps} = {}) {
  const region = QUIZ_REGIONS[regionId];
  const [catalogue, setCatalogue] = useState<QuizCatalogue | null>(null), [catalogueError, setCatalogueError] = useState(''), [catalogueRetry, setCatalogueRetry] = useState(0);
  const [settings, setSettings] = useState<QuizSettings>(block ? settingsFor(block.plan.setup, regionId) : {...defaults, side: region.defaultSide ?? defaults.side, systems: region.systems ?? defaults.systems, categories: ALL_CATEGORIES}), [phase, setPhase] = useState<'setup' | 'playing' | 'summary' | 'review'>('setup');
  const [session, setSession] = useState<QuizSession>({queue: [], answers: []}), [index, setIndex] = useState(0), [round, setRound] = useState(0);
  const [hidden, setHidden] = useState<string[]>([]), [peeling, setPeeling] = useState(false), [context, setContext] = useState(true);
  const [command, setCommand] = useState<{id: number; view: QuizView}>({id: 0, view: 'front'});
  const [readiness, setReadiness] = useState({key: '', ready: false}), [seen, setSeen] = useState({key: '', shown: false}), [load, setLoad] = useState({loaded: 0, total: 0});
  const [error, setError] = useState(''), [message, setMessage] = useState(''), [sceneRetry, setSceneRetry] = useState(0);
  // Level 1: given a name, find the structure. Level 3: given a structure, write its name (level 2, the guided lessons, now lives in 學習; the storage keys keep their L1/L3 names).
  const [level, setLevel] = useState<1 | 3>(block?.plan.level ?? 1), [language, setLanguage] = useState<AnswerLanguage>(block?.plan.language ?? 'any'), [needSide, setNeedSide] = useState(block?.plan.needSide ?? false);
  const [typed, setTyped] = useState(''), [hinted, setHinted] = useState(false), [clarity, setClarity] = useState(.45), [only, setOnly] = useState(false), [highlightIds, setHighlightIds] = useState<string[]>([]);
  const [saved, setSaved] = useState<string[]>([]), [sessionLevel, setSessionLevel] = useState<1 | 3>(1);
  const naming = sessionLevel === 3;
  /** The side choice is offered only when a structure of the chosen kinds is paired (the stomach's organ and vessels are all midline; only its nerves are left and right). Unknown until the catalogue is here. */
  const sided = !catalogue || catalogue.structures.some(s => s.side !== 'midline' && (settings.categories ?? ALL_CATEGORIES).includes(categoryOf(s)));
  const title = useRef<HTMLHeadingElement>(null), input = useRef<HTMLInputElement>(null);
  // handwriting: the board exists only while a handwritten question is open; `handView` holds the picture while the answer is being checked
  const [writing, setWriting] = useWritingMode(), pad = useRef<PadHandle>(null), [hasInk, setHasInk] = useState(false), [handView, setHandView] = useState<{mine: Blob | null; last: Blob | null} | null>(null);
  const scope = scopeOf(regionId, level);
  const [autoZoom, setAutoZoom] = useAutoZoom();
  // 逐字練習: the English name of the violet structure typed letter by letter (a choice of 看結構寫名稱, remembered with its sound and hint settings)
  const [letters, setLetters] = useLetterSettings(), [startedAt, setStartedAt] = useState(() => Date.now()), [typing, setTyping] = useState(false), [burst, setBurst] = useState<{id: number; x: number; y: number} | null>(null);
  const pointer = useRef<(() => {x: number; y: number} | null) | null>(null);
  const lettersOn = naming && letters.on;
  // saved mistakes of the typed-name level used to be under L2 (now L3): moved once, before the list is read
  useEffect(() => {migrateMistakes(); setSaved(loadMistakes(scope));}, [scope]);

  useEffect(() => {
    const abort = new AbortController();
    setCatalogueError('');
    void fetchModelBuffer(`${import.meta.env.BASE_URL}models/${region.file}`, 0, false, abort.signal)
      .then(bytes => {
        const data = parseCatalogue(bytes, regionId);
        if (!abort.signal.aborted) setCatalogue(data);
      })
      .catch(() => {if (!abort.signal.aborted) setCatalogueError('測驗目錄未能載入，請重試。');});
    return () => abort.abort();
  }, [catalogueRetry, region.file, regionId]);
  useEffect(() => {title.current?.focus();}, [phase, index]);
  // a block of a longer run starts by itself as soon as its catalogue is here
  const autoStarted = useRef(false);
  useEffect(() => {
    if (!block || !catalogue || autoStarted.current || phase !== 'setup') return;
    autoStarted.current = true;
    const next = createSession(level === 3 ? namingPool(catalogue, settings) : questionPool(catalogue, settings), block.count);
    if (next.queue.length) begin(next); else block.onBlockDone({region: regionId, total: 0, answered: 0, correct: 0, wrongIds: [], names: {}}, false);
  });

  const pool = useMemo(() => catalogue ? (level === 1 ? questionPool(catalogue, settings) : namingPool(catalogue, settings)) : [], [catalogue, settings, level]);
  const allInScope = useMemo(() => catalogue ? questionPool(catalogue, settings).length : 0, [catalogue, settings]);
  const structures = useMemo(() => new Map(catalogue?.structures.map(s => [s.id, s])), [catalogue]);
  const target = structures.get(session.queue[index]);
  const answer = session.answers[index];
  const picked = answer?.pickedId ? structures.get(answer.pickedId) : undefined;
  const section = region.sections.find(s => s.id === settings.section)!;
  const system = QUIZ_SYSTEMS.find(s => s.id === target?.system);
  const category = target ? QUIZ_CATEGORIES.find(c => c.id === categoryOf(target)) : undefined;
  const categories = settings.categories ?? ALL_CATEGORIES;
  const contextName = regionId === 'heart' ? '其他心臟構造' : regionId === 'lung' ? '其他肺構造' : regionId === 'brain' ? '其他腦構造' : regionId === 'ear' ? '其他耳構造' : regionId === 'eye' ? '其他眼構造' : regionId === 'abdomen' ? '其他腹部構造' : regionId && (ORGAN_IDS as string[]).includes(regionId) ? `其他${QUIZ_REGIONS[regionId].label}構造` : '骨骼';
  const questionKey = `${round}:${index}:${target?.id ?? ''}`;
  const ready = readiness.key === questionKey && readiness.ready && !error;
  const shown = seen.key === questionKey && seen.shown;
  const nextTarget = structures.get(session.queue[index + 1]);
  const correct = scoreOf(session.answers);
  const mistakes = session.answers.filter(a => !a.correct);
  const playing = phase === 'playing' || phase === 'review';

  // Papillary muscles and valve leaflets sit inside the chambers, so the heart quiz opens those questions with the chambers already moved aside.
  const openingHidden = (t?: QuizStructure) => regionId === 'heart' && t && (t.sections.includes('papillary') || t.sections.includes('valves') || t.sections.includes('interior')) ? (catalogue?.structures ?? []).filter(x => x.sections.includes('chambers')).map(x => x.id) : [];
  // The schematic interior and the pericardium would crowd every other question: they are drawn only when the question is about them.
  const autoHidden = useMemo(() => regionId === 'heart' && target ? (catalogue?.structures ?? []).filter(x => (x.sections.includes('interior') && !target.sections.includes('interior')) || (x.sections.includes('pericardium') && !target.sections.includes('pericardium'))).map(x => x.id) : [], [regionId, target, catalogue]);
  const clearQuestion = (t?: QuizStructure) => {setHidden(openingHidden(t)); setPeeling(false); setMessage(''); setError(''); setTyped(''); setHinted(false); setHighlightIds([]); setOnly(false); setHandView(null); setHasInk(false);};
  const begin = (next: QuizSession) => {
    if (!next.queue.length) return;
    setSession(next); setSessionLevel(level === 3 ? 3 : 1); setIndex(0); setRound(n => n + 1); clearQuestion(structures.get(next.queue[0])); setPhase('playing'); setStartedAt(Date.now());
  };
  const remember = (id: string, ok: boolean) => setSaved(addMistakes(scope, ok ? [] : [id], ok ? [id] : []));
  /** Level 3: judge the typed name; a close answer is shown with its correct spelling and goes to the mistakes. */
  const submit = () => {
    if (!target || answer || !ready || phase !== 'playing' || !typed.trim()) return;
    const related = [...structures.values()].filter(s => s.id !== target.id && s.system === target.system && relationOf(s, target));
    const verdict = judgeName(typed, target, {language, needSide}, related);
    setSession(sn => recordTyped(sn, index, typed.trim(), verdict.result, verdict.relation, verdict.relatedName)); remember(target.id, verdict.result === 'correct' && !hinted);
  };
  const giveUp = () => {if (!target || answer || !ready) return; setSession(sn => recordTyped(sn, index, null, 'skipped')); remember(target.id, false);};
  // Handwriting: 「對答案」 shows my writing next to the correct answer and waits for the self-grade (keys 1, 2, 3); 「不知道，看答案」 counts as wrong at once.
  const checkHand = async () => {
    if (!target || answer || !ready || !pad.current?.hasInk()) return;
    const [mine, last] = await Promise.all([pad.current.toBlob(), latestInk(scope, target.id)]);
    setHandView({mine, last});
  };
  const finishHand = async (grade: HandGrade, mine: Blob | null) => {
    if (!target || answer) return;
    const key = mine ? await saveInk(scope, target.id, mine) : null;
    setSession(sn => recordHand(sn, index, grade, key ?? undefined)); remember(target.id, grade === 'correct');
  };
  const giveUpHand = async () => {
    if (!target || answer || !ready) return;
    const [mine, last] = await Promise.all([pad.current?.hasInk() ? pad.current.toBlob() : Promise.resolve(null), latestInk(scope, target.id)]);
    setHandView({mine, last}); await finishHand('unknown', mine);
  };
  const choose = (id: string) => {
    if (!target || answer || !ready || phase !== 'playing') return;
    const structure = structures.get(id);
    // a space has no mesh of its own: tapping one of the structures that bound it or pass through it is the right answer, any other structure is wrong
    const ofSpace = !!target.space;
    if (!structure || (!ofSpace && structure.system !== target.system)) return;
    setMessage('');
    if (peeling) {setHidden(ids => ids.includes(id) ? ids : [...ids, id]); return;}
    const right = isRightPick(target, id);
    // a part of the target, or the whole the target belongs to, is close: shown as such and kept in the mistakes
    const rel = right || ofSpace ? null : relationOf(structure, target);
    setSession(s => recordAnswer(s, index, right ? target.id : id, rel ? (rel === 'part' ? 'typed-part' : 'typed-whole') : undefined)); setHidden([]); setPeeling(false); remember(target.id, right);
  };
  const reveal = () => {if (!ready || answer || !target) return; setSession(s => recordAnswer(s, index, null)); setHidden([]); setPeeling(false); setMessage(''); remember(target.id, false);};
  const nextQuestion = () => {
    if (!answer) return;
    if (index + 1 >= session.queue.length) setPhase('summary');
    else {setIndex(index + 1); clearQuestion(structures.get(session.queue[index + 1]));}
  };
  const changeView = (view: QuizView) => setCommand(c => ({id: c.id + 1, view}));
  /** 逐字練習: the name is done (or shown). A finished name gets the short effect on the model and the next question follows by itself after 0.6 s. */
  const finishLetters = (f: LettersFinish) => {
    if (!target || answer || phase !== 'playing') return;
    setSession(sn => recordLetters(sn, index, f.typed, {wrong: f.wrong, hints: f.hints}, f.result)); remember(target.id, f.result === 'correct');
    const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (f.result !== 'skipped' && !still) setBurst({id: Date.now(), ...(pointer.current?.() ?? {x: .5, y: .45})});
  };
  const lettersAuto = lettersOn && phase === 'playing' && !!answer?.letters && answer.result !== 'skipped';
  const advance = useRef(nextQuestion); advance.current = nextQuestion;
  /** 3D 主頁 style (typed names): the name is judged while it is typed and a right answer moves on by itself after a short pause; a wrong or skipped one stays until 下一題 is pressed. */
  const typedStage = naming && !lettersOn && writing !== 'handwriting' && (phase === 'playing' || phase === 'review');
  const submitRef = useRef(submit); submitRef.current = submit;
  useEffect(() => {
    if (!typedStage || phase !== 'playing' || !target || answer || !ready || !typed.trim()) return;
    const related = [...structures.values()].filter(s => s.id !== target.id && s.system === target.system && relationOf(s, target));
    if (judgeName(typed, target, {language, needSide}, related).result === 'correct') submitRef.current();
  }, [typed]);
  const autoNext = typedStage && phase === 'playing' && answer?.result === 'correct';
  useEffect(() => {
    if (!autoNext) return;
    const t = setTimeout(() => advance.current(), 900);
    return () => clearTimeout(t);
  }, [autoNext, questionKey]);
  useEffect(() => {
    if (!lettersAuto) return;
    const t = setTimeout(() => advance.current(), 600);
    return () => clearTimeout(t);
  }, [lettersAuto, questionKey]);
  useEffect(() => {if (!burst) return; const t = setTimeout(() => setBurst(null), 900); return () => clearTimeout(t);}, [burst]);
  const keyboard = useKeyboardFit(lettersOn && typing && playing);
  const before = session.answers.slice(0, index);
  let lettersStreak = 0;
  for (let i = before.length - 1; i >= 0 && before[i].letters && before[i].result === 'correct'; i--) lettersStreak++;
  const lettersWrong = before.reduce((n, a) => n + (a.letters?.wrong ?? 0), 0);
  const savedHere = useMemo(() => saved.filter(id => structures.has(id)), [saved, structures]);
  const result = answer ? (answer.result ?? (answer.correct ? 'correct' : 'wrong')) : undefined;
  const near = useMemo(() => catalogue && target ? neighbours(catalogue, target, 3) : [], [catalogue, target]);
  const wrongCount = session.answers.filter(a => (a.result ?? (a.correct ? 'correct' : 'wrong')) === 'wrong' || a.result === 'skipped').length, closeCount = session.answers.filter(a => a.result === 'close').length;
  const blockResult = (): BlockResult => ({region: regionId, total: session.queue.length, answered: session.answers.length, correct, wrongIds: session.answers.filter(a => !a.correct).map(a => a.targetId),
    names: Object.fromEntries(session.answers.map(a => structures.get(a.targetId)).filter((x): x is QuizStructure => !!x).map(x => [x.id, {name: x.name, chinese: x.chinese}])),
    letters: {questions: session.answers.filter(a => a.letters).length, wrong: session.answers.reduce((n, a) => n + (a.letters?.wrong ?? 0), 0), hints: session.answers.reduce((n, a) => n + (a.letters?.hints ?? 0), 0)}});
  const reviewItem = (i: number) => {setIndex(i); clearQuestion(structures.get(session.queue[i])); setPhase('review');};

  return <main className={`quiz-app quiz-phase-${phase}${lettersOn && playing ? ' is-letters' : ''}${keyboard ? ' is-keyboard' : ''}${typedStage ? ' stage-quiz' : ''}`} lang="zh-Hant">
    <header className="quiz-header">
      <a className="quiz-back" href="#/quiz" aria-label="返回 Quiz 設定"><ArrowLeft size={18}/><span>Quiz 設定</span></a>
      <ModeNav current="quiz"/>
      {typedStage && <div className="stage-quiz-count" role="status" aria-live="polite"><span><b>{Math.min(index + 1, session.queue.length)}</b> / {session.queue.length} 題</span><span>答對 <b>{session.answers.filter(a => a.correct).length}</b></span><span>連對 <b>{(() => {let n = 0; for (let i = session.answers.length - 1; i >= 0 && session.answers[i].correct; i--) n++; return n;})()}</b></span></div>}
      {phase === 'playing' ? <button data-slot="quiz-button" className="quiz-quiet" onClick={() => setPhase('summary')}>結束測驗 <X size={16}/></button> : phase === 'review' ? <button data-slot="quiz-button" className="quiz-quiet" onClick={() => setPhase('summary')}>返回成績 <ArrowLeft size={16}/></button> : <span className="quiz-header-tag">{region.tag}</span>}
    </header>

    {phase === 'setup' && block && <div className="quiz-pool-note" role="status" style={{padding: 32}}>{catalogueError || '正在準備題目…'}{catalogueError && <button data-slot="quiz-button" onClick={() => setCatalogueRetry(n => n + 1)}>重新載入</button>}</div>}
    {phase === 'setup' && !block && <div className="quiz-setup-content">
      <section className="quiz-intro">
        <div className="quiz-kicker"><Target size={15}/> Quiz</div>
        <h1 ref={title} tabIndex={-1}>{region.headline[0]}<br/>{region.headline[1]}</h1>
        <p>{region.description[0]}<br/>{region.description[1]}</p>
        <div className="quiz-how">
          <span><b>01</b>選擇部位與題目範圍</span>
          <span><b>02</b>旋轉模型，點出答案</span>
          <span><b>03</b>對照顏色，再練錯題</span>
        </div>
        <div className="quiz-color-key"><span><i className="correct-dot"/>正確位置</span><span><i className="wrong-dot"/>你點錯的構造</span></div>
        <p className="quiz-scope">{region.scope}</p>
        <a className="quiz-source" href={`${import.meta.env.BASE_URL}ATTRIBUTION.md`} target="_blank" rel="noreferrer">圖譜來源與使用範圍 ↗</a>
      </section>

      <section className="quiz-setup-card" aria-label={`設定${region.label}測驗`}>
        <div className="quiz-card-heading"><span className="quiz-kicker">本次練習</span><span>{catalogue ? `${catalogue.structures.filter(s => s.sections.length).length} 個構造` : '載入目錄中…'}</span></div>
        <fieldset className="quiz-level"><legend>等級 <small>Level</small></legend>
          <div className="quiz-level-grid">
            <button data-slot="quiz-button" aria-pressed={level === 1} onClick={() => {setLevel(1); setSettings(v => ({...v, count: v.count === 5 ? 10 : v.count}));}}><span><b>第一級</b>看名稱找結構<small>Level 1</small></span>{level === 1 && <Check size={17}/>}</button>
            <button data-slot="quiz-button" data-level="3" aria-pressed={level === 3} onClick={() => {setLevel(3); setSettings(v => ({...v, count: LEVEL3_COUNTS.includes(v.count) ? v.count : 10}));}}><span><b>第二級</b>看結構寫名稱<small>Level 2</small></span>{level === 3 && <Check size={17}/>}</button>
          </div>
        </fieldset>
        <fieldset><legend><b>01</b> {regionId === 'thorax' ? '練習哪一類構造？' : '練習哪個部位？'}</legend>
          <div className="quiz-region-grid">{region.sections.map(r => <button data-slot="quiz-button" key={r.id} aria-pressed={settings.section === r.id} onClick={() => setSettings(s => ({...s, section: r.id}))}><span>{r.label}<small>{r.english}</small></span>{settings.section === r.id ? <Check size={17}/> : <ChevronRight size={15}/>}</button>)}</div>
        </fieldset>
        <fieldset><legend><b>02</b> 題目範圍 <small>可選多個，任意組合</small></legend>
          <div className="quiz-system-grid quiz-category-grid">{QUIZ_CATEGORIES.map(c => {
            const count = catalogue ? questionPool(catalogue, {...settings, categories: [c.id]}).length : 0;
            const on = categories.includes(c.id);
            return <button data-slot="quiz-button" key={c.id} data-category={c.id} disabled={!!catalogue && !count} aria-pressed={on} onClick={() => setSettings(prev => ({...prev, categories: (prev.categories ?? ALL_CATEGORIES).includes(c.id) ? (prev.categories ?? ALL_CATEGORIES).filter(id => id !== c.id) : [...(prev.categories ?? ALL_CATEGORIES), c.id]}))}><i style={{background: c.color}}/><span>{c.label}<small>{c.english}</small></span><span className="quiz-count">{count}</span><span className="quiz-checkbox">{on && <Check size={12}/>}</span></button>;
          })}</div>
          <div className="quiz-category-tools"><button type="button" data-slot="quiz-button" className="quiz-text-button" onClick={() => setSettings(s => ({...s, categories: ALL_CATEGORIES}))}>全選</button><button type="button" data-slot="quiz-button" className="quiz-text-button" onClick={() => setSettings(s => ({...s, categories: []}))}>全部取消</button><span>灰色的類別在目前的部位與左右側下暫無題目</span></div>
        </fieldset>
        <div className="quiz-options-row">
          {sided && <fieldset><legend><b>03</b> 左右側</legend><div className="quiz-segmented">{([['right', '右側'], ['left', '左側'], ['both', '雙側']] as const).map(([id, label]) => <button data-slot="quiz-button" key={id} aria-pressed={settings.side === id} onClick={() => setSettings(s => ({...s, side: id}))}>{label}</button>)}</div></fieldset>}
          {<fieldset><legend>每回題數</legend><div className="quiz-segmented">{(level === 3 ? LEVEL3_COUNTS : [10, 20, 9999]).map(n => <button data-slot="quiz-button" key={n} aria-pressed={settings.count === n} onClick={() => setSettings(s => ({...s, count: n}))}>{n === 9999 ? '全部' : n}</button>)}</div></fieldset>}
        </div>
        <ExtendedToggle regions={[regionId]} checked={settings.extended === true} onChange={extended => setSettings(s => ({...s, extended}))} groups={settings.extendedGroups} onGroups={extendedGroups => setSettings(s => ({...s, extendedGroups}))} counts={catalogue ? extGroupCounts(catalogue) : undefined}/>
        {level === 3 && <div className="quiz-options-row quiz-naming-options">
          <fieldset><legend>作答語言 <small>Language</small></legend><div className="quiz-segmented">{([['en', '英文'], ['zh', '中文'], ['any', '任一']] as const).map(([id, label]) => <button data-slot="quiz-button" key={id} aria-pressed={language === id} onClick={() => setLanguage(id)}>{label}</button>)}</div></fieldset>
          <fieldset><legend>鏡頭 <small>Camera</small></legend><label className="quiz-context-toggle"><input type="checkbox" checked={autoZoom} onChange={e => setAutoZoom(e.target.checked)}/>鏡頭自動對準題目</label></fieldset>
          {sided && <fieldset><legend>左右側 <small>Side</small></legend><label className="quiz-context-toggle"><input type="checkbox" checked={needSide} onChange={e => setNeedSide(e.target.checked)}/>需要答出左右</label></fieldset>}
        </div>}
        {catalogue && <p className={`quiz-pool-note quiz-scope-count ${pool.length ? '' : 'is-empty'}`} role="status" aria-live="polite" data-count={pool.length}>{pool.length ? <>此範圍共 <b>{pool.length}</b> 題</> : `此範圍暫無題目${!settings.extended && EXTENDED_NOTE[regionId] ? '，可勾選「包括延伸範圍」' : ''}`}{level === 3 && allInScope !== pool.length && <> （第一級共 {allInScope} 題）</>}</p>}
        {catalogue && savedHere.length > 0 && <div className="quiz-saved-row"><AlertCircle size={15}/><span>錯題本（{level === 1 ? '第一級' : '第二級'}）：{savedHere.length} 題</span><button data-slot="quiz-button" className="quiz-secondary" onClick={() => begin(sessionOf(savedHere))}><RotateCcw size={14}/>只練錯題</button><button data-slot="quiz-button" className="quiz-text-button" onClick={() => {clearMistakes(scope); setSaved([]);}}><Trash2 size={14}/>清除</button></div>}
        {catalogueError && <div className="quiz-error" role="alert">{catalogueError}<button data-slot="quiz-button" onClick={() => setCatalogueRetry(n => n + 1)}>重新載入目錄</button></div>}
        <div className="quiz-start-row"><p>{!catalogue ? '正在準備題庫…' : !pool.length ? '請調整部位、題目範圍或左右側。' : `本回 ${Math.min(settings.count, pool.length)} 題 · ${pool.length} 個可練習構造`}</p><button data-slot="quiz-button" className="quiz-primary" disabled={!pool.length} onClick={() => begin(createSession(pool, settings.count))}>開始測驗 <ArrowRight size={18}/></button></div>
      </section>
    </div>}

    {playing && catalogue && target && <div className={`quiz-play-layout ${naming ? 'is-naming' : ''}${naming && !lettersOn && writing === 'handwriting' && !answer ? ' is-hand' : ''}${lettersOn ? ' is-letters' : ''}`}>
      <section className="quiz-stage" aria-label="點選模型作答">
        <QuizScene key={sceneRetry} pointer={pointer} catalogue={catalogue} view={{key: questionKey, target, section: settings.section, side: settings.side, answered: !!answer, pickedId: answer?.pickedId ?? null, hidden: autoHidden.length ? [...hidden, ...autoHidden] : hidden, context, peeling, command, mode: naming ? 'name' : 'find', clarity, only, highlightIds, progressive: true, zoom: naming && autoZoom ? 'target' : undefined, fly: naming && autoZoom, next: nextTarget && catalogue ? {catalogue, target: nextTarget} : undefined}}
          onReady={(key, value) => setReadiness({key, ready: value})} onShown={(key, value) => setSeen({key, shown: value})} onProgress={(loaded, total) => setLoad({loaded, total})} onError={setError} onPick={choose} onMessage={setMessage}/>
        <div className="quiz-stage-caption"><span>{section.id === 'all' ? (naming ? region.label : region.sections.find(s => s.id === target.sections[0])?.label) : section.label}</span><span>{category?.label}{sided && target.side !== 'midline' ? ` · ${settings.side === 'both' ? '雙側' : settings.side === 'right' ? '右側' : '左側'}` : ''}</span></div>
        <div className="quiz-view-buttons" aria-label="模型視角"><button data-slot="quiz-button" onClick={() => changeView('front')}>前面</button><button data-slot="quiz-button" onClick={() => changeView('back')}>後面</button><button data-slot="quiz-button" onClick={() => changeView('side')}>側面</button>{(regionId === 'lung' || regionId === 'brain') && <button data-slot="quiz-button" onClick={() => changeView('medial')}>內側面</button>}{regionId === 'brain' && <><button data-slot="quiz-button" onClick={() => changeView('top')}>上面</button><button data-slot="quiz-button" onClick={() => changeView('bottom')}>下面</button></>}<button data-slot="quiz-button" onClick={() => changeView('fit')} aria-label="模型置中"><RotateCcw size={16}/></button>{naming && <><button data-slot="quiz-button" onClick={() => changeView('random')} aria-label="隨機角度"><Shuffle size={15}/>隨機</button><button data-slot="quiz-button" onClick={() => changeView('answer')} aria-label="放大至目標"><Maximize2 size={15}/>放大</button></>}</div>
        {burst && <LettersBurst key={burst.id} x={burst.x} y={burst.y}/>}
        {!shown && !error && <div className="quiz-loading" role="status"><span className="quiz-spinner"/><strong>載入本題模型</strong><small>{load.loaded} / {load.total || '…'} 個模型套件</small></div>}
        {shown && !ready && !error && <div className="quiz-loading-chip" role="status"><span className="quiz-spinner"/>其餘構造載入中 {load.loaded} / {load.total}</div>}
        {error && <div className="quiz-model-error" role="alert"><strong>暫時未能作答</strong><p>{error}</p><button data-slot="quiz-button" className="quiz-primary" onClick={() => {setError(''); setReadiness({key: '', ready: false}); setSceneRetry(n => n + 1);}}>重新載入模型</button></div>}
        <div className="quiz-stage-hint">{naming ? (answer ? '可旋轉模型，對照紫色標示的構造' : '紫色標示的是哪個構造？拖曳旋轉 · 滾輪／雙指縮放') : answer ? '可旋轉模型，對照正確位置' : peeling ? '移開遮擋中：點選構造會暫時隱藏，不計分' : '拖曳旋轉 · 滾輪／雙指縮放 · 點選作答'}</div>
      </section>

      <aside className="quiz-question-card" aria-label="測驗題目">
        <div className="quiz-progress-label"><span>{region.label}{block && block.blocks > 1 ? `（第 ${block.index + 1} / ${block.blocks} 區）` : '辨認'}</span><b>{index + 1} <span>/ {session.queue.length}</span></b></div>
        <progress className="quiz-progress" value={session.answers.length} max={session.queue.length} aria-label="已作答題數"/>
        <div className="quiz-question-heading"><span className="quiz-kicker">{naming ? (answer ? 'ANSWER · 答案' : 'NAME IT · 請寫出名稱') : answer ? 'ANSWER · 答案' : 'FIND IT · 請找出'}</span><span className="quiz-system-label" style={{borderColor: category?.color}}>{category?.label}</span></div>
        {naming ? <>
          {answer?.letters && phase === 'review' ? <LettersAnswered target={target} needSide={needSide} abbr={letters.abbr} answer={answer}/> : lettersOn && phase === 'playing' && (!answer || answer.letters) ? <>
            <LettersPractice questionKey={questionKey} target={target} needSide={needSide} ready={ready} settings={letters} onSettings={setLetters} streak={lettersStreak} wrongBefore={lettersWrong} startedAt={startedAt} onFinish={finishLetters} onTyping={setTyping}/>
            {!answer && <div className="quiz-answer-tools quiz-naming-tools letters-tools">
              <div className="quiz-tool-row"><button type="button" data-slot="quiz-button" className="quiz-tool-button" disabled={!ready} onClick={() => changeView('random')}><Shuffle size={16}/><span>隨機角度<small>換一個看得到目標的視角</small></span></button><button type="button" data-slot="quiz-button" className="quiz-tool-button" disabled={!ready} onClick={() => changeView('answer')}><Maximize2 size={16}/><span>放大至目標</span></button></div>
            </div>}
            <LettersSwitch on onChange={on => setLetters({on})} disabled={!!answer}/>
          </> : !answer && writing === 'handwriting' ? <div className="quiz-name-form hand-form">
            <h1 className="quiz-target quiz-target-hidden" ref={title} tabIndex={-1}>紫色標示的是什麼構造？</h1>
            {!handView ? <>
              <HandwritingPad ref={pad} lines={boardLines(language, needSide)} hint={boardHint(language, needSide)} disabled={!ready} onInk={setHasInk}/>
              <div className="quiz-name-actions"><button type="button" data-slot="quiz-button" className="quiz-primary" disabled={!ready || !hasInk} onClick={() => void checkHand()}><Pencil size={16}/>對答案<small>Check answer</small></button><button type="button" data-slot="quiz-button" className="quiz-secondary" disabled={!ready} onClick={() => void giveUpHand()}><Eye size={17}/>不知道，看答案<small>Don't know, show answer</small></button></div>
            </> : <HandCompare target={target} mine={handView.mine} last={handView.last} onGrade={g => void finishHand(g, handView.mine)}/>}
            <div className="quiz-answer-tools quiz-naming-tools">
              <div className="quiz-tool-row"><button type="button" data-slot="quiz-button" className="quiz-tool-button" disabled={!ready} onClick={() => changeView('random')}><Shuffle size={16}/><span>隨機角度<small>換一個看得到目標的視角</small></span></button><button type="button" data-slot="quiz-button" className="quiz-tool-button" disabled={!ready} onClick={() => changeView('answer')}><Maximize2 size={16}/><span>放大至目標</span></button></div>
            </div>
            <WritingSwitch mode={writing} onChange={setWriting} disabled={!ready || !!handView}/>
            <LettersSwitch on={false} onChange={on => setLetters({on})} disabled={!!handView}/>
            <p className="quiz-message" role="status" aria-live="polite">{message}</p>
          </div> : !answer ? <form className="quiz-name-form" onSubmit={e => {e.preventDefault(); submit();}}>
            <h1 className="quiz-target quiz-target-hidden" ref={title} tabIndex={-1}>紫色標示的是什麼構造？</h1>
            <label htmlFor="quiz-typed">請輸入名稱<small>{language === 'en' ? '用英文作答' : language === 'zh' ? '用中文作答' : '英文或中文皆可'}{needSide ? '，並寫出左右側' : ''}</small></label>
            <input id="quiz-typed" ref={input} className="quiz-name-input" value={typed} onChange={e => setTyped(e.target.value)} autoComplete="off" autoCapitalize="off" spellCheck={false} lang={language === 'zh' ? 'zh-Hant' : 'en'} placeholder={namePlaceholder(regionId, language)} disabled={!ready}/>
            <div className="quiz-name-actions"><button type="submit" data-slot="quiz-button" className="quiz-primary" disabled={!ready || !typed.trim()}><Pencil size={16}/>送出<small>Enter</small></button><button type="button" data-slot="quiz-button" className="quiz-secondary stage-hint-btn" disabled={!ready || !target} onClick={() => setHinted(true)}>提示 Hint</button><button type="button" data-slot="quiz-button" className="quiz-secondary" disabled={!ready} onClick={giveUp}><Eye size={17}/>跳過 Skip<small>我不知道</small></button></div>
            {hinted && target && <p className="stage-hint-text" role="status">{language === 'zh' ? `中文名稱共 ${(target.chinese ?? target.name).length} 個字，開頭是「${(target.chinese ?? target.name).slice(0, 1)}」` : `英文開頭是 ${target.name.slice(0, 2).toUpperCase()}，共 ${target.name.replace(/[^A-Za-z]/g, '').length} 個字母`}（用過提示的題目會放進複習）</p>}
            <div className="quiz-answer-tools quiz-naming-tools">
              <div className="quiz-tool-row"><button type="button" data-slot="quiz-button" className="quiz-tool-button" disabled={!ready} onClick={() => changeView('random')}><Shuffle size={16}/><span>隨機角度<small>換一個看得到目標的視角</small></span></button><button type="button" data-slot="quiz-button" className="quiz-tool-button" disabled={!ready} onClick={() => changeView('answer')}><Maximize2 size={16}/><span>放大至目標</span></button></div>
              <label className="quiz-slider">周圍構造清晰度<input type="range" min={0} max={1} step={.05} value={clarity} onChange={e => setClarity(+e.target.value)} aria-label="周圍構造清晰度"/></label>
              <label className="quiz-context-toggle"><input type="checkbox" checked={only} onChange={e => setOnly(e.target.checked)}/>只看目標</label>
              {target.system !== 'skeletal' && <label className="quiz-context-toggle"><input type="checkbox" checked={context} onChange={e => setContext(e.target.checked)}/>顯示參照物</label>}
            </div>
            <WritingSwitch mode={writing} onChange={setWriting} disabled={!ready}/>
            <LettersSwitch on={false} onChange={on => setLetters({on})}/>
            <p className="quiz-message" role="status" aria-live="polite">{message}</p>
          </form> : answer.hand ? <HandAnswered target={target} answer={answer} fallback={handView?.mine ?? null} last={handView?.last ?? null} onZoom={() => changeView('answer')}/> : <NameFeedback result={result ?? 'wrong'} typed={answer.typed} relation={answer.relation} target={target} language={language} onZoom={() => changeView('answer')}/>}
        </> : <>
        <h1 className="quiz-target" ref={title} tabIndex={-1}><Name structure={target}/></h1>

        {answer ? <div className={`quiz-feedback ${answer.correct ? 'is-correct' : answer.result === 'close' ? 'is-close' : 'is-wrong'}`} role="status" aria-live="polite" aria-atomic="true">
          <div className="quiz-feedback-title">{answer.correct ? <CheckCircle2 size={21}/> : answer.result === 'close' ? <AlertCircle size={21}/> : answer.pickedId ? <XCircle size={21}/> : <Eye size={21}/>}<strong>{answer.correct ? '答對了！就是這個。' : answer.result === 'close' ? (answer.relation === 'typed-part' ? `接近了：你${answer.typed ? '寫' : '點選'}的是題目的其中一部分。` : `接近了：你${answer.typed ? '寫' : '點選'}的是題目所屬的整體。`) : answer.pickedId ? '答錯了，請對照正確位置。' : '本題已查看答案，之後可再練習。'}</strong></div>
          {picked && !answer.correct && <div className="quiz-answer-name"><span><i className="wrong-dot"/>你點選的是</span><b><Name structure={picked}/></b></div>}
          <div className="quiz-answer-name"><span><i className="correct-dot"/>{answer.correct ? '綠色顯示' : '正確位置用綠色顯示'}</span><b><Name structure={target}/></b></div>
          <button data-slot="quiz-button" className="quiz-text-button" onClick={() => changeView('answer')}><Target size={15}/>放大正確位置</button>
        </div> : <div className="quiz-answer-tools">
          <p>{target.space ? '空間本身沒有實體：請點選圍成這個空間的邊界構造，或從中通過的構造。作答後，邊界與通過的構造會以綠色顯示。' : <>請在模型上直接點選你認為正確的{category?.label}。{target.system !== 'skeletal' && `淡色${contextName}僅供定位。`}</>}</p>
          <button data-slot="quiz-button" className="quiz-tool-button" aria-pressed={peeling} disabled={!ready} onClick={() => {setPeeling(v => !v); setMessage('');}}><Layers size={17}/><span>{peeling ? '完成移開，返回作答' : '移開遮擋'}<small>{peeling ? '按下此鍵後，再點選模型作答' : '深層構造可先移開表面組織'}</small></span></button>
          {hidden.length > 0 && <button data-slot="quiz-button" className="quiz-text-button" onClick={() => {setHidden([]); setMessage('');}}><RotateCcw size={14}/>還原已移開的 {hidden.length} 個構造</button>}
          {target.system !== 'skeletal' && !target.space && <label className="quiz-context-toggle"><input type="checkbox" checked={context} onChange={e => setContext(e.target.checked)}/>顯示淡色{contextName}定位</label>}
          <p className="quiz-message" role="status" aria-live="polite">{message}</p>
        </div>}

        </>}
        {answer && !lettersAuto && <AnswerCard structure={target} catalogue={catalogue}/>}
        {naming && answer && !lettersAuto && near.length > 0 && <section className="quiz-neighbours" aria-label="鄰近相關構造"><h3>鄰近相關構造 <small>點擊在模型上高亮</small></h3><div>{near.map(n => {const shade = neighbourShade(highlightIds, n.id); return <button key={n.id} data-slot="quiz-button" aria-pressed={!!shade} style={shade ? {background: shade.fill, borderColor: shade.edge} : undefined} onClick={() => setHighlightIds(h => h.includes(n.id) ? h.filter(x => x !== n.id) : [...h, n.id])}><Name structure={n}/></button>;})}</div></section>}
        <div className="quiz-question-actions">
          {phase === 'review' ? <button data-slot="quiz-button" className="quiz-primary" onClick={() => setPhase('summary')}><ArrowLeft size={18}/>返回成績</button> : answer ? <button data-slot="quiz-button" className="quiz-primary" onClick={nextQuestion}>{index + 1 === session.queue.length ? '查看成績' : '下一題'}<ArrowRight size={18}/></button> : naming ? null : <button data-slot="quiz-button" className="quiz-secondary" disabled={!ready} onClick={reveal}><Eye size={17}/>不會，顯示答案</button>}
          <span className="quiz-live-score">答對 {correct} / {session.answers.length} 題{!answer && ' · 查看答案會列入錯題'}</span>
        </div>
      </aside>
    </div>}

    {phase === 'summary' && <section className="quiz-summary">
      <span className="quiz-kicker">PRACTICE COMPLETE</span>
      <h1 ref={title} tabIndex={-1}>{session.answers.length === session.queue.length ? '本回練習完成。' : '本回練習到此為止。'}</h1>
      <div className="quiz-result-score"><strong>{correct}</strong><span>/ {session.answers.length}<small>已作答題目中答對的數目</small></span></div>
      <p className="quiz-result-description">{section.label} · 完成 {session.answers.length} / {session.queue.length} 題{mistakes.length > 0 ? `，${mistakes.length} 題可以再練。` : session.answers.length ? '，全部答對。' : '。隨時可以重新開始。'}</p>
      {block ? <div className="quiz-summary-actions">
        <button data-slot="quiz-button" className="quiz-primary" onClick={() => block.onBlockDone(blockResult(), false)}>{block.nextLabel ? `下一區：${block.nextLabel}` : '查看總成績'}<ArrowRight size={17}/></button>
        {block.nextLabel && <button data-slot="quiz-button" className="quiz-secondary" onClick={() => block.onBlockDone(blockResult(), true)}>提早結束，查看總成績</button>}
      </div> :       <div className="quiz-summary-actions">{mistakes.length > 0 && <button data-slot="quiz-button" className="quiz-primary" onClick={() => begin(retryMistakes(session))}><RotateCcw size={17}/>只練錯題（{mistakes.length}）</button>}<button data-slot="quiz-button" className="quiz-secondary" onClick={() => begin(createSession(pool, settings.count))}>再練一回</button><button data-slot="quiz-button" className="quiz-text-button" onClick={() => setPhase('setup')}>重新選擇範圍</button><a className="quiz-text-button quiz-learn-link" href={learnHashOf(regionId)}>回去學習：到{region.label}學習地圖</a></div>}
      {sessionLevel === 3 && session.answers.length > 0 && <p className="quiz-result-split"><span className="is-correct">答對 {session.answers.filter(a => a.result === 'correct').length}</span><span className="is-close">接近 {session.answers.filter(a => a.result === 'close').length}</span><span className="is-wrong">答錯／不知道 {session.answers.filter(a => a.result === 'wrong' || a.result === 'skipped').length}</span></p>}
      {session.answers.length > 0 && <div className="quiz-review-list"><h2>逐題回顧<small>點選任一題回到該題的構造</small></h2>{session.answers.map((a, i) => {
        const item = structures.get(a.targetId)!;
        const state = a.result ?? (a.correct ? 'correct' : 'wrong');
        const label = {correct: '答對', close: '接近', wrong: '答錯', skipped: '不知道'}[state];
        const detail = sessionLevel === 3 ? (a.letters ? `逐字練習・錯字 ${a.letters.wrong}・提示 ${a.letters.hints}${a.result === 'skipped' ? '・已顯示答案' : ''}` : a.hand ? `手寫・${GRADE_LABEL[a.hand]}` : a.typed ? `你的答案：${a.typed}` : '本題已查看答案') : a.correct ? '答對' : a.pickedId ? `你選擇的是：${[structures.get(a.pickedId)?.chinese, structures.get(a.pickedId)?.name].filter(Boolean).join(' · ')}` : '本題已查看答案';
        return <button data-slot="quiz-button" className={`quiz-review-item is-${state}`} key={`${i}-${a.targetId}`} onClick={() => reviewItem(i)}><span className="quiz-review-dot"/><div><b>{i + 1}. <Name structure={item}/> <em>{label}</em></b><p>{detail}</p></div></button>;
      })}</div>}
    </section>}
  </main>;
}
