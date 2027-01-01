import {useEffect, useMemo, useState} from 'react';
import {AlertCircle, ArrowLeft, ArrowRight, Check, ChevronRight, Target, Zap} from 'lucide-react';
import {EXTENDED_NOTE, QUIZ_CATEGORIES, QUIZ_REGIONS, categoryOf, orderedRegions, questionPool, type QuizCategory, type QuizRegionId, type QuizSide} from './catalogue';
import {COUNT_CHOICES, MAX_COUNT, loadSetup, planOf, poolFor, saveSetup, savePlan, settingsFor, type QuizSetup} from './setup';
import {ModeNav} from './mode-nav';
import {CategoryPicker, ExtendedToggle, RegionPicker, toggleRegionIn, toggleSectionIn} from './setup-parts';
import {namingPool} from './level2';
import {useCatalogues} from './use-catalogue';
import {sumExtGroupCounts} from './ext-group-counts';
import {isGroupedRegion} from './extended-groups';
import {useLetterSettings} from './letters-ui';
import './quiz.css';

/** Quiz: the setup screen. Regions come from the question data; sections of several regions can be mixed, the kinds of structure are a multi-choice, the count is free, and the setup is remembered. */
export default function QuizSetupPage() {
  const [setup, setSetup] = useState<QuizSetup>(() => loadSetup()), [open, setOpen] = useState<string[]>([]), [custom, setCustom] = useState('');
  const [letters, setLetters] = useLetterSettings();
  const [quick, setQuick] = useState(false), [advanced, setAdvanced] = useState(false);
  useEffect(() => {document.title = 'Quiz · MJ Anatomy';}, []);
  useEffect(() => {saveSetup(setup);}, [setup]);
  const regions = orderedRegions(), chosen = regions.map(r => r.id).filter(id => setup.regions[id]);
  const {loaded, failed, reload} = useCatalogues(chosen);
  const update = (patch: Partial<QuizSetup>) => setSetup(s => ({...s, ...patch}));
  const toggleRegion = (id: QuizRegionId) => setSetup(s => ({...s, regions: toggleRegionIn(s.regions, id)}));
  const toggleSection = (id: QuizRegionId, section: string) => setSetup(s => ({...s, regions: toggleSectionIn(s.regions, id, section)}));
  const pools = useMemo(() => Object.fromEntries(chosen.filter(id => loaded[id]).map(id => [id, poolFor(loaded[id]!, setup, id).length])), [chosen.join(','), loaded, setup]); // eslint-disable-line react-hooks/exhaustive-deps
  const waiting = chosen.some(id => !loaded[id] && !failed.includes(id));
  const total = Object.values(pools).reduce((a, b) => a + b, 0);
  const countOf = (c: QuizCategory) => chosen.reduce((n, id) => {
    const cat = loaded[id]; if (!cat) return n;
    const only = {...setup, categories: [c]};
    return n + (setup.level === 3 ? namingPool(cat, settingsFor(only, id)).length : questionPool(cat, settingsFor(only, id)).length);
  }, 0);
  const asked = setup.count === 'all' ? total : Math.min(setup.count, total);
  const start = () => {
    const plan = planOf(setup, pools);
    if (!plan.blocks.length) return;
    savePlan(plan); location.hash = '#/quiz/run';
  };
  // 快速開始 10 題: the remembered setup with 10 questions (the first region when none is remembered, 看名稱找結構 when none was chosen); the quiz starts as soon as the question bank is ready
  const quickStart = () => {
    setSetup(s => ({...s, count: 10, categories: s.categories.length ? s.categories : QUIZ_CATEGORIES.map(c => c.id), regions: Object.keys(s.regions).length ? s.regions : {[regions[0].id]: ['all']}}));
    setCustom(''); setQuick(true);
  };
  useEffect(() => {
    if (!quick || waiting) return;
    setQuick(false);
    if (total && setup.categories.length) start();
    else setAdvanced(true);   // nothing to ask with these settings: show them instead of doing nothing
  }, [quick, waiting, total]); // eslint-disable-line react-hooks/exhaustive-deps
  const setCount = (v: number | 'all') => {update({count: v}); setCustom('');};
  /** Side choices only matter when a chosen region has paired structures; only the chosen kinds of structure count (a stomach's organ and vessels are midline). Shown while the data is still loading. */
  const sided = waiting || !chosen.length || chosen.some(id => !loaded[id] || loaded[id]!.structures.some(s => s.side !== 'midline' && setup.categories.includes(categoryOf(s))));
  const sideLabel: [QuizSide, string][] = [['right', '右側'], ['left', '左側'], ['both', '雙側']];
  return <main className="quiz-app quiz-setup-page" lang="zh-Hant">
    <header className="quiz-header">
      <a className="quiz-back" href="#/" aria-label="返回圖譜"><ArrowLeft size={18}/><span>返回圖譜</span></a>
      <ModeNav current="quiz"/>
      <span className="quiz-header-tag">自選範圍</span>
    </header>
    <div className="quiz-setup-content quiz-setup-wide">
      <section className="quiz-intro quiz-intro-wide">
        <div className="quiz-kicker"><Target size={15}/> CHECK YOURSELF</div>
        <h1 tabIndex={-1}>想考哪些範圍？</h1>
        <p>左邊選怎樣考，右邊選考哪裡：可以同時選多個區域、區段與多種構造，題目由選好的範圍隨機抽出、不重複。作答沒有提示，隨時可以提早結束，做過的題目照樣計分。</p>
        <p className="quiz-scope">還沒學過這個區域？先到<a href="#/learn">學習</a>走一遍關卡，再回來檢測。</p>
      </section>
      <section className="quiz-quick-start quiz-setup-card" aria-label="快速開始">
        <span><b lang="zh-Hant">快速開始 10 題</b><small lang="en">Quick start: 10 questions</small>
          <em>{Object.keys(setup.regions).length ? `用上次的範圍：${chosen.map(id => QUIZ_REGIONS[id].label).join('、')}` : `從「${regions[0]?.label ?? ''}」開始`} · {setup.level === 3 ? '看結構寫名稱' : '看名稱找結構'}</em></span>
        <button type="button" data-slot="quiz-button" className="quiz-primary" data-action="quick-start" disabled={quick || !regions.length} onClick={quickStart}><Zap size={16}/>{quick ? '準備題庫…' : '開始'}</button>
      </section>
      <details className="quiz-advanced" open={advanced} onToggle={e => setAdvanced((e.currentTarget as HTMLDetailsElement).open)}>
      <summary><ChevronRight size={15}/><b lang="zh-Hant">進階設定</b><small lang="en">Advanced settings</small><em>作答方式、範圍、內容類型、題數</em></summary>
      <div className="quiz-setup-split">
        <div className="quiz-setup-options" aria-label="作答設定">
        <fieldset><legend><b>01</b> 作答方式</legend>
          <div className="quiz-level-grid">
            <button type="button" data-slot="quiz-button" data-level="1" aria-pressed={setup.level === 1} onClick={() => update({level: 1})}><span className="quiz-level-copy"><b>看名稱找結構</b><span>在模型上點出答案</span><small>Level 1</small></span>{setup.level === 1 && <Check size={17}/>}</button>
            <button type="button" data-slot="quiz-button" data-level="3" aria-pressed={setup.level === 3} onClick={() => update({level: 3})}><span className="quiz-level-copy"><b>看結構寫名稱</b><span>輸入英文或中文名稱</span><small>Level 2</small></span>{setup.level === 3 && <Check size={17}/>}</button>
          </div>
        </fieldset>
        <div className="quiz-options-row">
          {sided && <fieldset><legend>左右側</legend><div className="quiz-segmented">{sideLabel.map(([id, label]) => <button type="button" data-slot="quiz-button" key={id} aria-pressed={setup.side === id} onClick={() => update({side: id})}>{label}</button>)}</div></fieldset>}
        </div>
        {setup.level === 3 && <div className="quiz-options-row quiz-naming-options">
          <fieldset className="setup-letters"><legend>練習方式</legend><div className="quiz-segmented">{([[false, '一般作答'], [true, '逐字練習']] as const).map(([on, label]) => <button type="button" data-slot="quiz-button" key={label} data-letters={on ? 'on' : 'off'} aria-pressed={letters.on === on} onClick={() => setLetters({on})}>{label}</button>)}</div>
            {letters.on && <p className="setup-letters-note">逐個字母打出英文名稱，打錯會即時提示。</p>}</fieldset>
          {!letters.on && <fieldset><legend>作答語言</legend><div className="quiz-segmented">{([['en', '英文'], ['zh', '中文'], ['any', '任一']] as const).map(([id, label]) => <button type="button" data-slot="quiz-button" key={id} aria-pressed={setup.language === id} onClick={() => update({language: id})}>{label}</button>)}</div></fieldset>}
          {sided && <fieldset><legend>左右側</legend><label className="quiz-context-toggle"><input type="checkbox" checked={setup.needSide} onChange={e => update({needSide: e.target.checked})}/>需要答出左右</label></fieldset>}
        </div>}
        <fieldset><legend><b>02</b> 內容類型 <small>可選多個，任意組合</small></legend>
          <CategoryPicker value={setup.categories} onChange={categories => update({categories})} count={c => chosen.length && !waiting ? countOf(c) : null}/>
          <div className="quiz-category-tools"><button type="button" data-slot="quiz-button" className="quiz-text-button" onClick={() => update({categories: QUIZ_CATEGORIES.map(c => c.id)})}>全選</button><button type="button" data-slot="quiz-button" className="quiz-text-button" onClick={() => update({categories: []})}>全部取消</button><span>灰色的類別在選定範圍內暫無題目</span></div>
        </fieldset>
        <fieldset><legend><b>03</b> 題數</legend>
          <div className="quiz-segmented">{COUNT_CHOICES.map(n => <button type="button" data-slot="quiz-button" key={n} aria-pressed={setup.count === n && !custom} onClick={() => setCount(n)}>{n}</button>)}
            <button type="button" data-slot="quiz-button" aria-pressed={setup.count === 'all'} onClick={() => setCount('all')}>全部</button></div>
          <label className="setup-custom">自訂題數<input type="number" inputMode="numeric" min={1} max={MAX_COUNT} value={custom} placeholder="例如 15" onChange={e => {setCustom(e.target.value); const n = Math.floor(Number(e.target.value)); if (n >= 1) update({count: Math.min(n, MAX_COUNT)});}}/></label>
        </fieldset>
        <label className="quiz-context-toggle setup-remember"><input type="checkbox" checked={setup.remember} onChange={e => update({remember: e.target.checked})}/>記住這次的設定，下次預設用回</label>
        </div>
      <section className="quiz-setup-card quiz-setup-scopecard" aria-label="設定 Quiz">
          <div className="quiz-setup-scope">
        <fieldset><legend>範圍 <small>可多選區域、器官與區段</small></legend>
          <RegionPicker regions={setup.regions} open={open} setOpen={setOpen} onRegion={toggleRegion} onSection={toggleSection}/>
        </fieldset>
        {failed.length > 0 && <div className="quiz-error" role="alert">{failed.map(id => QUIZ_REGIONS[id].label).join('、')}的題庫未能載入。<button data-slot="quiz-button" onClick={reload}>重新載入</button></div>}
          </div>
        <ExtendedToggle regions={chosen} checked={setup.extended === true} onChange={extended => update({extended})} groups={setup.extendedGroups} onGroups={extendedGroups => update({extendedGroups})} counts={sumExtGroupCounts(chosen.filter(isGroupedRegion).map(id => loaded[id]))}/>
        <div className="quiz-start-row"><div className="quiz-start-text">
          <p className={`quiz-pool-note quiz-scope-count ${total || !chosen.length ? '' : 'is-empty'}`} role="status" aria-live="polite" data-count={total}>{!chosen.length ? '請先選擇至少一個區域。' : waiting ? '正在準備題庫…' : total ? <>此範圍共 <b>{total}</b> 題，本回抽 <b>{asked}</b> 題</> : `此範圍暫無題目，請調整區段、內容類型或左右側${!setup.extended && chosen.some(id => EXTENDED_NOTE[id]) ? '，或勾選「包括延伸範圍」' : ''}。`}</p>
          {!setup.categories.length && <p className="quiz-start-warn"><AlertCircle size={13}/> 請至少選一種內容類型。</p>}</div>
          <button data-slot="quiz-button" className="quiz-primary" disabled={!total || waiting || !setup.categories.length} onClick={start}>開始測驗 <ArrowRight size={18}/></button></div>
      </section>
      </div>
      </details>
    </div>
  </main>;
}
