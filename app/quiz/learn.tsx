import {useEffect, useMemo, useRef, useState} from 'react';
import {AlertCircle, ArrowLeft, ArrowRight, Check, CheckCircle2, Eye, Layers, Lock, Maximize2, Pause, Play, RotateCcw, Target, XCircle} from 'lucide-react';
import {FOCUS_COUNT_LEARN, QUIZ_CATEGORIES, QUIZ_REGIONS, categoryOf, learnHashOf, type QuizCatalogue, type SceneFocus, type QuizRegionId, type QuizSettings, type QuizStructure} from './catalogue';
import {AnswerCard, Name, QuizScene} from './parts';
import {structureCard} from './card';
import {CHAPTERS, buildChapterLessons, hasChapters} from './chapters';
import {buildLessons, hasSectionLessons, hintFor, pairKeyOf, pickSides, scopeKeyOf, seededShuffle, type Lesson} from './lessons';
import {applyReview, dayKey, dueIds, loadReview, resultKey, saveReview} from './lesson-progress';
import {addMistakes, loadMistakes, scopeOf} from './mistakes';
import {groupReview, reviewGroupOf, reviewLessons, reviewRound, scanReview, solveEverywhere} from './review-hub';
import {autoHidden, judgePick, openingHidden} from './find-round';
import {PASS_RATE, loadMapMode, saveMapMode, loadLast, saveLast, saveVisit, continueLesson, loadProgress, migrateOnce, migrateGroupsOnce, migrateGroupsV2Once, migrateProgress, loadUnlockAll, mapOf, markStarted, needReview, percentOf, passes, recordTest, saveProgress, saveUnlockAll, type LessonStep} from './learn-progress';
import {neighbours} from './level2';
import {ModeNav} from './mode-nav';
import {ExtendedToggle} from './setup-parts';
import {useCatalogue} from './use-catalogue';
import type {QuizView} from './viewer';
import {useAutoZoom} from './auto-zoom';
import {hasLessonGroups} from './lesson-groups';
import {extGroupCounts} from './ext-group-counts';
import {cleanGroups, isGroupedRegion, type ExtGroupId} from './extended-groups';
import {BADGES, badgeOf, saveBadgeSummary} from './badges';
import {DAILY_COUNT, dailyStatus, loadDaily, nextDaily, pickDaily, saveDaily} from './daily';
import {TOUR_STEP_MS, hasTour, loadTourOn, saveTourOn, tourHidden, tourOtherSides, tourMove, laterParts} from './tour';
import './quiz.css';

const STEPS: {id: LessonStep; zh: string; en: string; kicker: string}[] = [
  {id: 'know', zh: '認識', en: 'Get to know', kicker: 'GET TO KNOW · 認識'},
  {id: 'practice', zh: '練習', en: 'Practice', kicker: 'PRACTICE · 在模型上找出'},
  {id: 'test', zh: '過關測驗', en: 'Pass test', kicker: 'PASS TEST · 沒有提示'},
];
interface Run {
  id: number;
  kind: 'lesson' | 'review';
  /** 每日 10 題: a review round made of the day's ten (its result is kept for the card on the map). */
  daily?: true;
  lesson?: Lesson;
  title: {en: string; zh: string};
  step: LessonStep;
  queue: string[];
  /** The structures this round asks: one side of every left–right pair, drawn when the round starts (the practice and the pass test shuffle these). */
  picked?: string[];
  pos: number;
  /** First attempt of each structure in the current step. */
  firsts: {id: string; ok: boolean}[];
  requeued: boolean;
  done?: {correct: number; total: number; passed: boolean; wrongIds: string[]};
  /** The anatomy tour at the start of a chapter (按章節): on while it plays; the lesson is on its 認識 step underneath and goes on with it when the tour is over or skipped. */
  tour?: {playing: boolean};
}
interface Answer {pickedId: string | null; ok: boolean; relation?: 'typed-part' | 'typed-whole'}

/** The structure ids the learner got wrong in the Quiz (levels 1 and 3), the pass tests and the mock exam, and has not answered correctly since: shown as 需複習 on the map. */
const flaggedOf = (regionId: QuizRegionId) => new Set([...loadMistakes(scopeOf(regionId, 1)), ...loadMistakes(scopeOf(regionId, 2)), ...loadMistakes(scopeOf(regionId, 3))]);

/** 學習: the level map of one region and the three-step lesson (認識 → 練習 → 過關測驗, 80% unlocks the next lesson). */
const EXTENDED_KEY = 'mj-learn-extended';
const loadExtended = () => {try {return localStorage.getItem(EXTENDED_KEY) === '1';} catch {return false;}};
const saveExtended = (on: boolean) => {try {if (on) localStorage.setItem(EXTENDED_KEY, '1'); else localStorage.removeItem(EXTENDED_KEY);} catch {/* private window */}};
/** 頭、頸「延伸範圍」的分組（app/quiz/extended-groups.ts）：打開的組別，每個區域各記一份，預設全關。 */
const groupsKey = (region: string) => `mj-learn-extended-groups:${region}`;
const loadGroups = (region: string): ExtGroupId[] => {try {return cleanGroups(JSON.parse(localStorage.getItem(groupsKey(region)) ?? '[]'));} catch {return [];}};
const saveGroups = (region: string, groups: ExtGroupId[]) => {try {if (groups.length) localStorage.setItem(groupsKey(region), JSON.stringify(groups)); else localStorage.removeItem(groupsKey(region));} catch {/* private window */}};
export default function LearnRegion({region: regionId}: {region: QuizRegionId}) {
  const region = QUIZ_REGIONS[regionId];
  const {catalogue, error: catalogueError, reload} = useCatalogue(regionId);
  // 「包括延伸範圍」 (regions with a default range only): a separate set of lessons with its own progress key, remembered on this device
  const [extended, setExtended] = useState(loadExtended);
  const [groups, setGroups] = useState<ExtGroupId[]>(() => loadGroups(regionId));
  useEffect(() => {setGroups(loadGroups(regionId));}, [regionId]);
  const settings = useMemo<QuizSettings>(() => ({section: 'all', side: region.defaultSide ?? 'right', systems: [], categories: QUIZ_CATEGORIES.map(c => c.id), scope: 'all', extended: extended && !isGroupedRegion(regionId), extendedGroups: groups.length ? groups : undefined, count: 9999}), [region, extended, groups, regionId]);
  useEffect(() => {document.title = `${region.label}學習 · MJ Anatomy`;}, [region]);
  return <main className="quiz-app learn-app" lang="zh-Hant" data-region={regionId}>
    {catalogue ? <LearnBody catalogue={catalogue} regionId={regionId} settings={settings} onExtended={on => {saveExtended(on); setExtended(on);}} onGroups={next => {saveGroups(regionId, next); setGroups(next);}}/> : <>
      <LearnHeader regionId={regionId}/>
      <div className="lesson-hub" role="status">{catalogueError ? <div className="quiz-error" role="alert">{catalogueError}<button data-slot="quiz-button" onClick={reload}>重新載入題庫</button></div> : <p className="quiz-pool-note">正在準備關卡…</p>}</div>
    </>}
  </main>;
}
function LearnHeader({regionId, right}: {regionId: QuizRegionId; right?: React.ReactNode}) {
  return <header className="quiz-header">
    <a className="quiz-back" href="#/learn" aria-label="返回區域選擇"><ArrowLeft size={18}/><span>返回區域選擇</span></a>
    <ModeNav current="learn"/>
    {right ?? <span className="quiz-header-tag">{QUIZ_REGIONS[regionId].label}</span>}
  </header>;
}

function LearnBody({catalogue, regionId, settings, onExtended, onGroups}: {catalogue: QuizCatalogue; regionId: QuizRegionId; settings: QuizSettings; onExtended: (on: boolean) => void; onGroups: (next: ExtGroupId[]) => void}) {
  const [autoZoom, setAutoZoom] = useAutoZoom();
  const region = QUIZ_REGIONS[regionId], scopeKey = scopeKeyOf(settings), mistakeScope = scopeOf(regionId, 2);
  // 按類型 (the lessons cut by the kind of structure) or 按章節 (the lessons cut by dissection chapter, regions with a chapter table only); the two keep their own progress
  const chaptered = hasChapters(regionId), [mapMode, setMapModeState] = useState<'type' | 'chapter'>(() => chaptered ? loadMapMode(regionId) : 'type');
  const setMapMode = (mode: 'type' | 'chapter') => {setMapModeState(mode); saveMapMode(regionId, mode);};
  const [tourOn, setTourOnState] = useState(loadTourOn);
  const setTourOn = (on: boolean) => {setTourOnState(on); saveTourOn(on);};
  const typeLessons = useMemo(() => buildLessons(catalogue, settings, undefined, {region: regionId, sections: hasSectionLessons(regionId)}), [catalogue, settings, regionId]);
  // the cut by position, before the groups: its progress is carried over to the groups once (migrateGroupsOnce)
  const positionLessons = useMemo(() => hasLessonGroups(regionId) || hasSectionLessons(regionId) ? buildLessons(catalogue, settings) : [], [catalogue, settings, regionId]);
  // the first cut by group (kept in lesson-groups-v1.ts): progress saved for it is carried over to the current cut once (migrateGroupsV2Once)
  const firstCutLessons = useMemo(() => hasLessonGroups(regionId) ? buildLessons(catalogue, settings, undefined, {region: regionId, legacy: true}) : [], [catalogue, settings, regionId]);
  const chapterLessons = useMemo(() => chaptered ? buildChapterLessons(catalogue, settings, CHAPTERS[regionId]) : [], [catalogue, settings, chaptered, regionId]);
  const lessons = mapMode === 'chapter' && chapterLessons.length ? chapterLessons : typeLessons;
  const structures = useMemo(() => new Map(catalogue.structures.map(s => [s.id, s])), [catalogue]);
  // the chapter lessons cut the default range only, so their progress does not depend on the extended range
  const chapterScopeKey = scopeKeyOf({...settings, extended: false, extendedGroups: undefined});
  const keyOf = (l: {key: string}) => resultKey(l.key.startsWith('ch-') ? chapterScopeKey : scopeKey, l.key);
  const today = useMemo(() => dayKey(), []);
  const legacyLessons = useMemo(() => buildLessons(catalogue, settings, undefined, {merge: false}), [catalogue, settings]);
  const [progress, setProgress] = useState(() => {
    const loaded = loadProgress(regionId), keyOfLesson = (l: {key: string}) => resultKey(scopeKey, l.key);
    const byId = new Map(catalogue.structures.map(s => [s.id, s])), nameOf = (id: string) => { const s = byId.get(id); return s ? pairKeyOf(s) : id; };
    const pairs = migrateOnce(regionId, loaded, () => migrateProgress(loaded, keyOfLesson, legacyLessons.map(l => ({key: l.key, itemKeys: [...new Set(l.ids.map(nameOf))]})), typeLessons.map(l => ({key: l.key, itemKeys: l.items.map(i => nameOf(i.id))}))));
    const itemsOf = (ls: typeof typeLessons) => ls.map(l => ({key: l.key, itemKeys: l.items.map(i => nameOf(i.id))}));
    const second = firstCutLessons.length ? migrateGroupsV2Once(regionId, scopeKey, pairs, () => migrateProgress(pairs, keyOfLesson, itemsOf(firstCutLessons), itemsOf(typeLessons))) : pairs;
    return positionLessons.length ? migrateGroupsOnce(regionId, scopeKey, second, () => migrateProgress(second, keyOfLesson, positionLessons.map(l => ({key: l.key, itemKeys: l.items.map(i => nameOf(i.id))})), typeLessons.map(l => ({key: l.key, itemKeys: l.items.map(i => nameOf(i.id))}))), typeLessons.map(l => keyOfLesson(l))) : second;
  }), [unlockAll, setUnlockAll] = useState(() => loadUnlockAll());
  const [daily, setDaily] = useState(() => loadDaily(regionId));
  const [review, setReview] = useState(() => loadReview(regionId)), [flagged, setFlagged] = useState(() => flaggedOf(regionId));
  const [run, setRun] = useState<Run | null>(null), runs = useRef(0);
  const [answer, setAnswer] = useState<Answer | null>(null), [hidden, setHidden] = useState<string[]>([]), [peeling, setPeeling] = useState(false), [context, setContext] = useState(true);
  const [message, setMessage] = useState(''), [command, setCommand] = useState<{id: number; view: QuizView}>({id: 0, view: 'front'});
  const [readiness, setReadiness] = useState({key: '', ready: false}), [seen, setSeen] = useState({key: '', shown: false}), [load, setLoad] = useState({loaded: 0, total: 0}), [error, setError] = useState(''), [sceneRetry, setSceneRetry] = useState(0);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {title.current?.focus();}, [run?.id, run?.step, run?.done, run?.pos]);

  const target = run && !run.done ? structures.get(run.queue[run.pos]) : undefined;
  const questionKey = run && target ? `${run.id}:${run.step}:${run.pos}:${target.id}` : '';
  const ready = readiness.key === questionKey && readiness.ready && !error;
  const shown = seen.key === questionKey && seen.shown;
  const nextTarget = run && !run.done ? structures.get(run.queue[run.pos + 1]) : undefined;
  /** The two sides of a pair share one review: the id of every side of the item it belongs to. */
  const siblings = useMemo(() => {const m = new Map<string, string[]>(); for (const l of [...typeLessons, ...chapterLessons]) for (const i of l.items) for (const id of i.ids) m.set(id, i.ids); return m;}, [typeLessons, chapterLessons]);
  const sidesOf = (id: string) => siblings.get(id) ?? [id];
  const dueHere = useMemo(() => {const seen = new Set<string>(); return dueIds(review, today).filter(id => structures.has(id)).filter(id => {const k = (siblings.get(id) ?? [id])[0]; if (seen.has(k)) return false; seen.add(k); return true;}).map(id => pickSides([{key: id, id, ids: siblings.get(id) ?? [id]}], `${regionId}:${today}:review`)[0]);}, [review, today, structures, siblings, regionId]);
  const map = useMemo(() => mapOf(lessons, keyOf, progress, unlockAll), [lessons, progress, unlockAll]); // eslint-disable-line react-hooks/exhaustive-deps
  const passedCount = lessons.filter(l => progress[keyOf(l)]?.passed).length;
  // the learning entrance has no lessons loaded: the map leaves the counts it saw there (the badge of the region)
  useEffect(() => {if (lessons.length) saveBadgeSummary(regionId, passedCount, lessons.length);}, [regionId, passedCount, lessons.length]);
  const hint = useMemo(() => target && run?.step === 'practice' ? hintFor(target, structureCard(target).fields) : null, [target, run?.step]);
  const near = useMemo(() => target && run?.step === 'practice' ? neighbours(catalogue, target, 3) : [], [catalogue, target, run?.step]);
  const changeView = (view: QuizView) => setCommand(c => ({id: c.id + 1, view}));

  const prepare = (t?: QuizStructure) => {setAnswer(null); setHidden(openingHidden(regionId, catalogue, t)); setPeeling(false); setMessage(''); setError('');};
  const begin = (next: Omit<Run, 'id'>) => {
    runs.current += 1; setReadiness({key: '', ready: false});
    prepare(structures.get(next.queue[0])); setRun({...next, id: runs.current});
  };
  /** Which side of every pair a round asks is drawn from this seed: the same round gives the same sides, the next round (another try of the pass test) draws again. */
  const roundSeed = (lesson: Lesson) => `${regionId}:${lesson.key}:round${progress[keyOf(lesson)]?.tries ?? 0}`;
  const startLesson = (lesson: Lesson) => {
    saveLast(regionId, mapMode, lesson.key); saveVisit({region: regionId, mode: mapMode, key: lesson.key, zh: lesson.zh, en: lesson.en, at: Date.now()});
    setProgress(p => {const next = markStarted(p, keyOf(lesson), today); saveProgress(regionId, next); return next;});
    const picked = pickSides(lesson.items, roundSeed(lesson));
    begin({kind: 'lesson', lesson, title: {en: lesson.en, zh: lesson.zh}, step: 'know', queue: picked, picked, pos: 0, firsts: [], requeued: false, ...(tourOn && hasTour(lesson) ? {tour: {playing: true}} : {})});
  };
  /** Skip the two learning steps: straight to the pass test (same 80 % bar, spaced review and weak marks). A retest uses a new seed so the order differs. */
  const startTest = (lesson: Lesson, retest = false) => {
    saveLast(regionId, mapMode, lesson.key); saveVisit({region: regionId, mode: mapMode, key: lesson.key, zh: lesson.zh, en: lesson.en, at: Date.now()});
    setProgress(p => {const next = markStarted(p, keyOf(lesson), today); saveProgress(regionId, next); return next;});
    const again = retest ? `:again${runs.current + 1}` : '', picked = pickSides(lesson.items, roundSeed(lesson) + again);
    const queue = seededShuffle(picked, `${regionId}:${lesson.key}:test${again}`);
    begin({kind: 'lesson', lesson, title: {en: lesson.en, zh: lesson.zh}, step: 'test', queue, picked, pos: 0, firsts: [], requeued: false});
  };
  /** 每日 10 題: the day's ten (see daily.ts) as a round without hints. */
  const startDaily = () => {
    const itemOf = new Map<string, string>(); for (const l of [...typeLessons, ...chapterLessons]) for (const i of l.items) for (const id of i.ids) itemOf.set(id, i.id);
    const asItem = (ids: string[]) => [...new Set(ids.map(id => itemOf.get(id)).filter((x): x is string => !!x))];
    const passedItems = [...typeLessons, ...chapterLessons].filter(l => progress[keyOf(l)]?.passed).flatMap(l => l.items.map(i => i.id));
    const seed = `${regionId}:${today}:daily`;
    const chosen = pickDaily(seed, {due: asItem(dueIds(review, today)), weak: asItem([...flagged]), passed: passedItems, other: typeLessons.flatMap(l => l.items.map(i => i.id))});
    if (!chosen.length) return;
    const items = chosen.map(id => ({key: id, id, ids: siblings.get(id) ?? [id]}));
    begin({kind: 'review', daily: true, title: {en: 'Daily 10', zh: '每日 10 題'}, step: 'test', queue: seededShuffle(pickSides(items, seed), seed), pos: 0, firsts: [], requeued: false});
  };
  const startReview = () => begin({kind: 'review', title: {en: 'Review due today', zh: '今日複習'}, step: 'test', queue: seededShuffle(dueHere, `${regionId}:${today}:review`), pos: 0, firsts: [], requeued: false});
  const leave = () => {setRun(null); setAnswer(null); setFlagged(flaggedOf(regionId));};
  /** 複習 → 「只複習這組」 (#/learn/<region>?review=<group>): a review round of the structures of that group that are still on the review list of this region. The address is cleaned at once, so a reload does not start it again. */
  const reviewStarted = useRef(false);
  useEffect(() => {
    const group = reviewGroupOf(location.hash); if (group === null || reviewStarted.current) return;
    reviewStarted.current = true; history.replaceState(null, '', location.pathname + location.search + learnHashOf(regionId));
    const ids = [...new Set([...flaggedOf(regionId), ...(scanReview()[regionId] ?? [])])], reviewBy = reviewLessons(regionId, catalogue), round = reviewRound(catalogue.structures, region.sections, ids, group, reviewBy), seen = new Set<string>();
    const queue = round.map(x => x.id).filter(id => structures.has(id)).filter(id => {const k = (siblings.get(id) ?? [id])[0]; if (seen.has(k)) return false; seen.add(k); return true;})
      .map(id => pickSides([{key: id, id, ids: siblings.get(id) ?? [id]}], `${regionId}:${today}:myreview`)[0]);
    const label = group === 'all' ? null : groupReview(catalogue.structures, region.sections, ids, reviewBy).find(g => g.id === group);
    if (queue.length) begin({kind: 'review', title: {en: `Review${label ? ': ' + label.english : ''}`, zh: `複習${label ? '：' + label.label : ''}`}, step: 'test', queue: seededShuffle(queue, `${regionId}:${today}:myreview`), pos: 0, firsts: [], requeued: false});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /** 學習 entrance → 「繼續上次」 / 「從這裡開始」 (#/learn/<region>?continue=1): opens the lesson opened last on this map (or the next open one), or the first open lesson of the map when nothing was opened yet. The address is cleaned at once, so a reload does not start it again. */
  const continued = useRef(false);
  useEffect(() => {
    if (continued.current || !/[?&]continue=1/.test(location.hash)) return;
    continued.current = true; history.replaceState(null, '', location.pathname + location.search + learnHashOf(regionId));
    const target = continueLesson(map, loadLast(regionId, mapMode)) ?? map.flatMap(g => g.items).find(i => i.state === 'current');
    if (target) startLesson(target.lesson);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /** A first attempt of the pass test or of a review: it feeds the spaced review and the list of structures that need another look. */
  const remember = (id: string, ok: boolean) => {
    // the left and the right of a pair are one name: the answer counts for both
    const ids = sidesOf(id);
    setReview(rv => {let next = rv; for (const x of ids) next = applyReview(next, x, ok, today); saveReview(regionId, next); return next;});
    addMistakes(mistakeScope, ok ? [] : ids, ok ? ids : []);
    // a structure answered right in a review round (複習) leaves the review list of every level, not only of the lessons
    if (ok && run?.kind === 'review') solveEverywhere(regionId, ids);
  };
  const settle = (picked: QuizStructure | null, ok: boolean, relation?: Answer['relation']) => {
    if (!run || !target) return;
    const first = !run.firsts.some(f => f.id === target.id);
    if (run.step === 'test' && first) remember(target.id, ok);
    setRun({...run, firsts: first ? [...run.firsts, {id: target.id, ok}] : run.firsts});
    setAnswer({pickedId: picked?.id ?? null, ok, relation}); setHidden([]); setPeeling(false); setMessage('');
  };
  const choose = (id: string) => {
    if (!run || !target || answer || !ready || run.step === 'know') return;
    const picked = structures.get(id);
    if (peeling) {if (picked) setHidden(ids => ids.includes(id) ? ids : [...ids, id]); return;}
    const verdict = judgePick(target, picked);
    if (verdict.ignore) return;
    setMessage(''); settle(picked!, verdict.right, verdict.relation);
  };
  const giveUp = () => {if (ready && !answer) settle(null, false);};

  const finish = (r: Run) => {
    const correct = r.firsts.filter(f => f.ok).length, total = r.firsts.length, wrongIds = r.firsts.filter(f => !f.ok).map(f => f.id);
    if (r.daily && total > 0) {const next = nextDaily(loadDaily(regionId), today, correct, total); saveDaily(regionId, next); setDaily(next);}
    if (r.kind === 'lesson' && r.lesson) {
      const next = recordTest(progress, keyOf(r.lesson), correct, total, today); setProgress(next); saveProgress(regionId, next);
      setRun({...r, done: {correct, total, passed: passes(correct, total), wrongIds}});
    } else setRun({...r, done: {correct, total, passed: wrongIds.length === 0, wrongIds}});
    setFlagged(flaggedOf(regionId));
  };
  const go = (r: Run, patch: Partial<Run>, first: string) => {prepare(structures.get(first)); setRun({...r, ...patch});};
  // ---- 解剖導覽 (the tour at the start of a chapter) ----
  const endTour = () => {if (run?.tour) go(run, {tour: undefined, pos: 0}, run.queue[0]);};
  const tourBy = (direction: 1 | -1) => {
    if (!run?.tour) return;
    const move = tourMove(run.pos, run.queue.length, direction);
    if (move.done) return endTour();
    if (move.pos !== run.pos) go(run, {pos: move.pos}, run.queue[move.pos]);
  };
  const tourPlay = (playing: boolean) => setRun(r => r?.tour ? {...r, tour: {playing}} : r);
  const tourRef = useRef(tourBy); tourRef.current = tourBy;
  const next = () => {
    if (!run) return;
    if (run.tour) return tourBy(1);
    if (run.step === 'know') {
      if (run.pos + 1 < run.queue.length) return go(run, {pos: run.pos + 1}, run.queue[run.pos + 1]);
      const queue = seededShuffle(run.picked ?? run.lesson!.ids, `${regionId}:${run.lesson!.key}:practice`);
      return go(run, {step: 'practice', queue, pos: 0, firsts: [], requeued: false}, queue[0]);
    }
    if (!answer) return;
    if (run.pos + 1 < run.queue.length) return go(run, {pos: run.pos + 1}, run.queue[run.pos + 1]);
    if (run.step === 'practice') {
      const wrong = run.firsts.filter(f => !f.ok).map(f => f.id);
      // the ones answered wrongly come back once at the end of the practice
      if (wrong.length && !run.requeued) return go(run, {queue: [...run.queue, ...wrong], pos: run.pos + 1, requeued: true}, wrong[0]);
      const queue = seededShuffle(run.picked ?? run.lesson!.ids, `${regionId}:${run.lesson!.key}:test`);
      return go(run, {step: 'test', queue, pos: 0, firsts: [], requeued: false}, queue[0]);
    }
    finish(run);
  };
  // the tour goes on by itself a few seconds after a structure is shown (and not before the structure is drawn)
  useEffect(() => {
    if (!run?.tour?.playing || !shown) return;
    const timer = window.setTimeout(() => tourRef.current(1), TOUR_STEP_MS);
    return () => window.clearTimeout(timer);
  }, [run?.tour?.playing, questionKey, shown]); // eslint-disable-line react-hooks/exhaustive-deps
  // Enter moves on
  useEffect(() => {
    if (!run || run.done || (run.step !== 'know' && !answer)) return;
    const onKey = (e: KeyboardEvent) => {if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement) && !(e.target instanceof HTMLAnchorElement)) {e.preventDefault(); next();}};
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const lessonIndex = run?.lesson ? lessons.findIndex(l => l.key === run.lesson!.key) : -1;
  /** Look at the structures answered wrongly once more (step 1 with just those). */
  const reviseWrong = (ids: string[]) => {if (!run?.lesson) return; runs.current += 1; setReadiness({key: '', ready: false}); prepare(structures.get(ids[0])); setRun({...run, id: runs.current, done: undefined, step: 'know', queue: ids, pos: 0, firsts: [], requeued: false});};

  // ---- result ----
  if (run?.done) {
    const d = run.done, wrong = d.wrongIds.map(id => structures.get(id)).filter((s): s is QuizStructure => !!s);
    const nextLesson = run.kind === 'lesson' && d.passed ? (run.lesson!.chapter ? lessons[lessonIndex + 1] : lessons.slice(lessonIndex + 1).find(l => l.category === run.lesson!.category)) : undefined;
    return <>
      <LearnHeader regionId={regionId}/>
      <section className="quiz-summary lesson-result" aria-label="測驗成績" data-passed={d.passed}>
        <span className="quiz-kicker">{run.kind === 'lesson' ? 'PASS TEST' : run.daily ? 'DAILY 10' : 'REVIEW'}</span>
        <h1 ref={title} tabIndex={-1}>{run.kind === 'lesson' ? (d.passed ? '過關了！' : '還差一點，再複習一下。') : run.daily ? '今日 10 題完成。' : '複習完成。'}</h1>
        <p className="lesson-result-name"><b lang="en">{run.title.en}</b><small lang="zh-Hant">{run.title.zh}</small></p>
        <div className="quiz-result-score"><strong>{d.correct}</strong><span>/ {d.total}<small>答對題數（{percentOf(d.correct, d.total)}%）{run.kind === 'lesson' ? `，需達 ${Math.round(PASS_RATE * 100)}% 才過關` : ''}</small></span></div>
        {run.kind === 'lesson' && <p className="learn-unlock" role="status">{d.passed ? (nextLesson ? '已解鎖下一關。' : '這個類別的關卡已全部過關。') : '未達 80%：先複習答錯的構造，再測一次。'}</p>}
        {wrong.length > 0 && <p className="quiz-result-description">需要再看的構造：{wrong.map(s => s.name).join('、')}。已列入錯題與明日複習。</p>}
        <div className="quiz-summary-actions">
          {run.kind === 'lesson' && wrong.length > 0 && <button data-slot="quiz-button" className="quiz-primary" onClick={() => reviseWrong(d.wrongIds)}><RotateCcw size={16}/>複習答錯的 {wrong.length} 個</button>}
          {nextLesson && <button data-slot="quiz-button" className="quiz-primary" onClick={() => startLesson(nextLesson)}>下一關 <ArrowRight size={17}/></button>}
          {run.kind === 'lesson' && <button data-slot="quiz-button" className="quiz-secondary" onClick={() => startLesson(run.lesson!)}>從頭再學這一關</button>}
          {run.kind === 'lesson' && <button data-slot="quiz-button" className="quiz-secondary" data-action="retest" onClick={() => startTest(run.lesson!, true)}>重考過關測驗</button>}
          <button data-slot="quiz-button" className="quiz-text-button" onClick={leave}>返回關卡地圖</button>
        </div>
      </section>
    </>;
  }

  // ---- lesson play ----
  if (run && target) {
    const step = STEPS.find(s => s.id === run.step)!, category = QUIZ_CATEGORIES.find(c => c.id === categoryOf(target));
    const know = run.step === 'know', touring = !!run.tour;
    // the chapter's first part has a fourth, first step: the anatomy tour
    const steps = run.kind === 'lesson' && (touring || (hasTour(run.lesson) && tourOn)) ? [{id: 'tour' as const, zh: '解剖導覽'}, ...STEPS] : STEPS;
    const stepNo = touring ? 0 : steps.findIndex(s => s.id === run.step);
    const hide = [...autoHidden(regionId, catalogue, target), ...(touring ? [...tourHidden(run.queue, run.pos, sidesOf), ...tourOtherSides(run.queue, run.pos, sidesOf), ...laterParts(run.lesson, chapterLessons, sidesOf)] : [])];
    // 認識: nothing is picked, so the scene is the target, the bones and the structures nearest to the target; the practice step (where every candidate must be there) is brought into memory meanwhile
    const focus: SceneFocus | undefined = know ? {count: FOCUS_COUNT_LEARN, ...(touring ? {keep: run.lesson!.items.flatMap(i => i.ids)} : {})} : undefined, knowNext = know && run.pos + 1 < run.queue.length;
    const last = run.pos + 1 >= run.queue.length, goesOn = !(last && (run.step === 'test' || run.requeued || !run.firsts.some(f => !f.ok)));
    return <>
      <LearnHeader regionId={regionId} right={<button data-slot="quiz-button" className="quiz-quiet" onClick={leave}>離開關卡 <ArrowLeft size={16}/></button>}/>
      <div className={`quiz-play-layout is-lesson ${know ? 'is-naming' : ''}`} data-step={run.step}>
        <section className="quiz-stage" aria-label="3D 模型">
          <QuizScene key={sceneRetry} catalogue={catalogue} view={{key: questionKey, target, section: 'all', side: target.side === 'left' || target.side === 'right' ? target.side : settings.side, answered: !!answer, pickedId: answer?.pickedId ?? null, hidden: hide.length ? [...hidden, ...hide] : hidden, context, peeling, command, mode: know ? 'name' : 'find', clarity: .45, only: false, highlightIds: [], progressive: true, focus, next: nextTarget ? {catalogue, target: nextTarget, focus: knowNext ? focus : undefined, warm: know ? target : undefined} : know ? {catalogue, target, focus, warm: target} : undefined, lesson: know ? {seed: `${regionId}:${target.id}`, apart: false} : undefined, zoom: know ? 'target' : autoZoom ? 'area' : undefined, fly: touring ? 'previous' : undefined}}
            onReady={(key, value) => setReadiness({key, ready: value})} onShown={(key, value) => setSeen({key, shown: value})} onProgress={(loaded, total) => setLoad({loaded, total})} onError={setError} onPick={choose} onMessage={setMessage}/>
          {touring && shown && <div className="tour-label" role="status" aria-live="polite"><Name structure={target}/><small>{run.pos + 1} / {run.queue.length}</small></div>}
          <div className="quiz-stage-caption"><span>{region.label}</span><span>{category?.label} · {target.side === 'midline' ? '中線' : target.side === 'right' ? '右側' : '左側'}</span></div>
          <div className="quiz-view-buttons" aria-label="模型視角"><button data-slot="quiz-button" onClick={() => changeView('front')}>前面</button><button data-slot="quiz-button" onClick={() => changeView('back')}>後面</button><button data-slot="quiz-button" onClick={() => changeView('side')}>側面</button>
            {regionId === 'lung' || regionId === 'brain' ? <button data-slot="quiz-button" onClick={() => changeView('medial')}>內側面</button> : null}
            {regionId === 'brain' ? <><button data-slot="quiz-button" onClick={() => changeView('top')}>上面</button><button data-slot="quiz-button" onClick={() => changeView('bottom')}>下面</button></> : null}
            <button data-slot="quiz-button" onClick={() => changeView('fit')} aria-label="模型置中"><RotateCcw size={16}/></button>{(know || answer) && <button data-slot="quiz-button" onClick={() => changeView('answer')} aria-label="放大至目標"><Maximize2 size={15}/>放大</button>}</div>
          {!shown && !error && <div className="quiz-loading" role="status"><span className="quiz-spinner"/><strong>載入本題模型</strong><small>{load.loaded} / {load.total || '…'} 個模型套件</small></div>}
          {shown && !ready && !error && <div className="quiz-loading-chip" role="status"><span className="quiz-spinner"/>其餘構造載入中 {load.loaded} / {load.total}</div>}
          {error && <div className="quiz-model-error" role="alert"><strong>暫時未能作答</strong><p>{error}</p><button data-slot="quiz-button" className="quiz-primary" onClick={() => {setError(''); setReadiness({key: '', ready: false}); setSceneRetry(n => n + 1);}}>重新載入模型</button></div>}
          <div className="quiz-stage-hint">{touring ? (run.tour!.playing ? '解剖導覽播放中 · 可暫停、上一步、下一步或略過' : '已暫停 · 拖曳旋轉 · 按「播放」繼續') : know ? '紫色標示的是這個構造 · 拖曳旋轉 · 滾輪／雙指縮放' : answer ? '可旋轉模型，對照正確位置' : peeling ? '移開遮擋中：點選構造會暫時隱藏，不計分' : '拖曳旋轉 · 滾輪／雙指縮放 · 點選作答'}</div>
        </section>

        <aside className="quiz-question-card" aria-label="學習關卡" data-target={target.id} data-step={run.step}>
          <div className="quiz-progress-label"><span>{run.title.zh}</span><b>{Math.min(run.pos + 1, run.queue.length)} <span>/ {run.queue.length}</span></b></div>
          <progress className="quiz-progress" value={know ? run.pos + 1 : run.pos + (answer ? 1 : 0)} max={run.queue.length} aria-label="本步驟進度"/>
          {run.kind === 'lesson' && <ol className="lesson-rounds" aria-label={`${steps.length === 4 ? '四' : '三'}個步驟`}>{steps.map((s, n) => <li key={s.id} className={n === stepNo ? 'is-now' : n < stepNo ? 'is-done' : ''} aria-current={n === stepNo ? 'step' : undefined}>{n < stepNo ? <Check size={12}/> : <b>{n + 1}</b>}{s.zh}</li>)}</ol>}
          {run.step === 'practice' && run.requeued && run.pos >= run.queue.length - run.firsts.filter(f => !f.ok).length && <p className="lesson-again" role="status"><RotateCcw size={13}/> 剛才答錯的構造再出現一次</p>}
          <div className="quiz-question-heading"><span className="quiz-kicker">{answer ? 'ANSWER · 答案' : touring ? 'TOUR · 解剖導覽' : step.kicker}</span><span className="quiz-system-label" style={{borderColor: category?.color}}>{category?.label}</span></div>
          {touring ? <>
            <h1 className="quiz-target" ref={title} tabIndex={-1}><Name structure={target}/></h1>
            <p className="lesson-copy-note" role="status" aria-live="polite">由淺到深逐個看：紫色標示的是現在這個構造，已看過的留在畫面上，還沒看的先隱藏。</p>
          </> : know ? <>
            <h1 className="quiz-target" ref={title} tabIndex={-1}><Name structure={target}/></h1>
            <p className="lesson-copy-note">紫色標示的就是這個構造。看完名稱與重點，再按「下一個」。</p>
            <AnswerCard structure={target} lesson catalogue={catalogue}/>
          </> : <>
            <h1 className="quiz-target" ref={title} tabIndex={-1}><Name structure={target}/></h1>
            {!answer ? <div className="quiz-answer-tools">
              <p>{target.space ? '空間本身沒有實體：請點選圍成這個空間的邊界構造，或從中通過的構造。' : <>請在模型上直接點選你認為正確的{category?.label}。</>}</p>
              {run.step === 'practice' && (hint?.location || near.length > 0) && <div className="lesson-hint" aria-label="提示"><span className="lesson-hint-title">提示</span>
                {hint?.location && <p className="lesson-hint-location"><b>{hint.location.label}</b>{hint.location.text}</p>}
                {near.length > 0 && <p className="lesson-hint-location"><b>鄰近</b>{near.map(n => n.chinese ?? n.name).join('、')}</p>}
              </div>}
              <button data-slot="quiz-button" className="quiz-tool-button" aria-pressed={peeling} disabled={!ready} onClick={() => {setPeeling(v => !v); setMessage('');}}><Layers size={17}/><span>{peeling ? '完成移開，返回作答' : '移開遮擋'}<small>{peeling ? '按下此鍵後，再點選模型作答' : '深層構造可先移開表面組織'}</small></span></button>
              {hidden.length > 0 && <button data-slot="quiz-button" className="quiz-text-button" onClick={() => {setHidden([]); setMessage('');}}><RotateCcw size={14}/>還原已移開的 {hidden.length} 個構造</button>}
              {target.system !== 'skeletal' && !target.space && <label className="quiz-context-toggle"><input type="checkbox" checked={context} onChange={e => setContext(e.target.checked)}/>顯示淡色參照物</label>}
              <label className="quiz-context-toggle"><input type="checkbox" checked={autoZoom} onChange={e => setAutoZoom(e.target.checked)}/>鏡頭自動對準題目</label>
              <p className="quiz-message" role="status" aria-live="polite">{message}</p>
            </div> : <div className={`quiz-feedback ${answer.ok ? 'is-correct' : answer.relation ? 'is-close' : 'is-wrong'}`} role="status" aria-live="polite" aria-atomic="true">
              <div className="quiz-feedback-title">{answer.ok ? <CheckCircle2 size={21}/> : answer.relation ? <AlertCircle size={21}/> : answer.pickedId ? <XCircle size={21}/> : <Eye size={21}/>}<strong>{answer.ok ? '答對了！就是這個。' : answer.relation ? (answer.relation === 'typed-part' ? '接近了：你點選的是題目的其中一部分。' : '接近了：你點選的是題目所屬的整體。') : answer.pickedId ? '答錯了，請對照綠色的正確位置。' : '已顯示正確位置。'}</strong></div>
              {answer.pickedId && !answer.ok && structures.get(answer.pickedId) && <div className="quiz-answer-name"><span><i className="wrong-dot"/>你點選的是</span><b><Name structure={structures.get(answer.pickedId)!}/></b></div>}
              <button data-slot="quiz-button" className="quiz-text-button" onClick={() => changeView('answer')}><Target size={15}/>放大正確位置</button>
            </div>}
            {answer && (run.step === 'practice' || !answer.ok) && <AnswerCard structure={target} lesson catalogue={catalogue}/>}
          </>}
          <div className="quiz-question-actions">
            {touring ? <div className="tour-controls" role="group" aria-label="解剖導覽控制">
              <button data-slot="quiz-button" className="quiz-secondary" data-tour="prev" disabled={run.pos === 0} onClick={() => tourBy(-1)}><ArrowLeft size={16}/>上一步</button>
              <button data-slot="quiz-button" className="quiz-secondary" data-tour="toggle" aria-pressed={!run.tour!.playing} onClick={() => tourPlay(!run.tour!.playing)}>{run.tour!.playing ? <><Pause size={16}/>暫停</> : <><Play size={16}/>播放</>}</button>
              <button data-slot="quiz-button" className="quiz-primary" data-tour="next" onClick={() => tourBy(1)}>{run.pos + 1 >= run.queue.length ? '開始認識' : '下一步'}<ArrowRight size={18}/></button>
              <button data-slot="quiz-button" className="quiz-text-button" data-tour="skip" onClick={endTour}>略過導覽</button>
            </div> : know ? <>
              <button data-slot="quiz-button" className="quiz-secondary" disabled={run.pos === 0} onClick={() => go(run, {pos: run.pos - 1}, run.queue[run.pos - 1])}><ArrowLeft size={16}/>上一個</button>
              <button data-slot="quiz-button" className="quiz-primary" onClick={next}>{last ? (run.kind === 'lesson' ? '開始練習' : '完成') : '下一個'}<ArrowRight size={18}/></button>
            </> : answer ? <button data-slot="quiz-button" className="quiz-primary" onClick={next}>{!last ? '下一題' : goesOn ? '進入過關測驗' : '查看成績'}<ArrowRight size={18}/></button>
              : <button data-slot="quiz-button" className="quiz-secondary" disabled={!ready} onClick={giveUp}><Eye size={17}/>不會，顯示答案</button>}
            <span className="quiz-live-score">{run.step === 'test' ? `答對 ${run.firsts.filter(f => f.ok).length} / ${run.firsts.length} 題` : run.step === 'practice' ? '練習不計入過關' : `${run.pos + 1} / ${run.queue.length}`}</span>
          </div>
        </aside>
      </div>
    </>;
  }

  // ---- level map ----
  // 繼續上次的關卡: the lesson opened last on this map, or the next open one when it has been passed since (read when the map is drawn, so it is always the latest)
  const resume = continueLesson(map, loadLast(regionId, mapMode));
  const badge = badgeOf(passedCount, lessons.length);
  const dailyState = dailyStatus(daily, today), dailyPool = typeLessons.reduce((n, l) => n + l.items.length, 0);
  return <>
    <LearnHeader regionId={regionId}/>
    <section className="lesson-hub learn-map" aria-label="關卡地圖" data-passed={passedCount} data-total={lessons.length}>
      <div className="lesson-hub-head">
        <span className="quiz-kicker"><Target size={15}/> LEVEL MAP</span>
        <h1 ref={title} tabIndex={-1}>{region.label}學習<small lang="en">Learn · {region.english}</small></h1>
        <p>每關三步：<b>認識</b>（逐個看位置與重點）→ <b>練習</b>（在模型上找，有提示）→ <b>過關測驗</b>（沒有提示，答對 80% 以上解鎖下一關）。</p>
        {chaptered && <div className="learn-map-mode quiz-segmented" role="group" aria-label="關卡排法"><button data-slot="quiz-button" data-map-mode="type" aria-pressed={mapMode === 'type'} onClick={() => setMapMode('type')}>按類型</button><button data-slot="quiz-button" data-map-mode="chapter" aria-pressed={mapMode === 'chapter'} onClick={() => setMapMode('chapter')}>按章節</button></div>}
        {mapMode === 'chapter' && lessons === chapterLessons && <p className="lesson-hub-note">按解剖實習的次序分章，只含預設範圍；進度與「按類型」分開記。</p>}
        {mapMode === 'chapter' && lessons === chapterLessons && <label className="quiz-context-toggle learn-tour-toggle"><input type="checkbox" checked={tourOn} onChange={e => setTourOn(e.target.checked)}/>每章開頭先看解剖導覽（由淺到深逐個結構）</label>}
        <p className="lesson-hub-total"><b>{lessons.length} 關 · 已過關 {passedCount}</b></p>
        {lessons.length > 0 && <p className="learn-badge" data-badge={badge.tier} role="status"><span className="learn-badge-chip">{badge.tier === 'none' ? '尚未獲得徽章' : BADGES.find(b => b.tier === badge.tier)!.zh}</span>{badge.next ? `再過關 ${badge.next.more} 關得${badge.next.zh}` : '全部過關，已得金徽章。'}<small>過關 1/3 得銅徽章，2/3 得銀徽章，全部過關得金徽章</small></p>}
      </div>
      <div className="lesson-hub-extra">
        {resume && <div className="lesson-card lesson-resume" data-resume={resume.lesson.key}>
          <span><b lang="zh-Hant">繼續上次的關卡</b><small lang="en">Continue where you left off</small><em>{resume.lesson.zh} · {resume.lesson.ids.length} 個構造{progress[keyOf(resume.lesson)]?.started ? ' · 進行中' : ''}</em></span>
          <button data-slot="quiz-button" className="quiz-primary" data-action="resume" onClick={() => startLesson(resume.lesson)}>繼續 <ArrowRight size={16}/></button>
        </div>}
        <div className="lesson-card lesson-daily" data-done={dailyState.doneToday ? 'true' : 'false'}>
          <span><b lang="zh-Hant">每日 10 題</b><small lang="en">Daily 10</small><em>{dailyState.doneToday ? `今天已完成：答對 ${daily!.correct} / ${daily!.total}` : `今天的 ${Math.min(DAILY_COUNT, dailyPool)} 題：先考到期複習與需複習的構造，再補已過關的關卡`}{dailyState.streak > 0 ? ` · 已連續 ${dailyState.streak} 天` : ''}</em></span>
          <button data-slot="quiz-button" className="quiz-primary" data-action="daily" disabled={!dailyPool} onClick={startDaily}>{dailyState.doneToday ? '再做一次' : '開始'} <ArrowRight size={16}/></button>
        </div>
        <div className="lesson-card lesson-review" data-due={dueHere.length}>
          <span><b lang="zh-Hant">今日複習</b><small lang="en">Review due today</small><em>{dueHere.length ? `${dueHere.length} 個構造到了複習日` : '今天沒有需要複習的構造；過關測驗答對的構造會在 1、3、7、14、30 天後回來'}</em></span>
          <button data-slot="quiz-button" className="quiz-primary" disabled={!dueHere.length} onClick={startReview}>開始複習 <ArrowRight size={16}/></button>
        </div>
        <ExtendedToggle regions={[regionId]} checked={settings.extended === true} onChange={onExtended} groups={settings.extendedGroups} onGroups={onGroups} counts={extGroupCounts(catalogue)}/>
      </div>
      {!lessons.length && <p className="quiz-pool-note is-empty" role="status">這個區域暫時沒有關卡。</p>}
      {map.map(({category, items}) => {
        const chapter = items[0].lesson.chapter, found = QUIZ_CATEGORIES.find(c => c.id === category);
        const def = chapter ? {label: chapter.zh, english: chapter.en, color: '#6b7a8c'} : found!, done = items.filter(i => i.state === 'passed').length;
        return <section key={category} className="lesson-group" data-category={category} data-chapter={chapter ? chapter.id : undefined} aria-label={def.label}>
          <h2><i style={{background: def.color}}/>{def.label}<small lang="en">{def.english}</small><span className="lesson-group-sum">{done} / {items.length} 關</span></h2>
          <ol className="lesson-grid learn-path">{items.map(({lesson, state}) => {
            const p = progress[keyOf(lesson)], weak = needReview(lesson.items.filter(i => i.ids.some(id => flagged.has(id))).map(i => i.id), new Set(lesson.items.filter(i => i.ids.some(id => flagged.has(id))).map(i => i.id))), started = state === 'current' && !!p?.started;
            return <li key={lesson.key}><button data-slot="quiz-button" className={`lesson-card lesson-item is-${state} ${started ? 'is-started' : ''}`} data-lesson={lesson.key} data-state={state} disabled={state === 'locked'} aria-label={`${lesson.zh}，${state === 'passed' ? '已過關' : state === 'locked' ? '未解鎖' : started ? '進行中' : '可開始'}`} onClick={() => startLesson(lesson)}>
              <span className="lesson-item-text"><b lang="en">{lesson.en}</b><small lang="zh-Hant">{lesson.zh}</small><em>{lesson.ids.length} 個構造{p?.best ? ` · 最佳 ${p.best}%` : ''}</em>
                {weak.length > 0 && <span className="learn-weak" title={weak.map(id => structures.get(id)?.name).filter(Boolean).join('、')}><AlertCircle size={12}/>需複習 {weak.length} 個</span>}</span>
              <span className="lesson-item-side learn-state">{state === 'passed' ? <><Check size={18}/><small>已過關</small></> : state === 'locked' ? <><Lock size={16}/><small>未解鎖</small></> : <><Play size={16}/><small>{started ? '進行中' : '開始'}</small></>}</span>
            </button>{state !== 'locked' && <button data-slot="quiz-button" className="lesson-direct" data-action="direct-test" aria-label={`${lesson.zh}：直接考過關測驗`} onClick={() => startTest(lesson)}>直接考過關測驗<small>跳過認識與練習</small></button>}</li>;
          })}</ol>
        </section>;
      })}
      <label className="learn-unlock-all"><input type="checkbox" checked={unlockAll} onChange={e => {setUnlockAll(e.target.checked); saveUnlockAll(e.target.checked);}}/>解鎖全部關卡（自行安排進度）</label>
      <p className="lesson-hub-foot"><a className="quiz-text-button learn-quiz-link" href={region.hash}>到 Quiz 檢測這個區域</a></p>
      <p className="lesson-hub-note"><AlertCircle size={13}/> 進度只存在這個瀏覽器，不會上傳。</p>
    </section>
  </>;
}
