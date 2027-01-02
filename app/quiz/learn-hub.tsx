import {useEffect, useMemo} from 'react';
import {ArrowLeft, ArrowRight, Brain, ChevronRight, Dna, Droplets, Ear, Eye, GraduationCap, Heart, Layers, Utensils, Wind, Waves, Activity} from 'lucide-react';
import type {ReactNode} from 'react';
import {learnHashOf, orderedRegions} from './catalogue';
import {loadProgress, loadVisit} from './learn-progress';
import {badgeName, loadBadgeSummary, loadSavedCounts} from './badges';
import {ModeNav} from './mode-nav';
import {RegionGroups} from './setup-parts';
import {organGroups} from './organ-systems';
import './quiz.css';

/** 學習 entrance: the regions come from the question data (QUIZ_REGIONS), so a new region shows up here without any change to this page. */
export default function LearnHub() {
  useEffect(() => {document.title = '學習 · MJ Anatomy';}, []);
  const regions = orderedRegions();
  const cleared = useMemo(() => Object.fromEntries(regions.map(r => [r.id, Object.values(loadProgress(r.id)).filter(p => p.passed).length])), []); // eslint-disable-line react-hooks/exhaustive-deps
  const badges = useMemo(() => Object.fromEntries(regions.map(r => [r.id, loadBadgeSummary(r.id)])), []); // eslint-disable-line react-hooks/exhaustive-deps
  // 「繼續上次」: back into the lesson opened last; with no record, 「從這裡開始」: the first open lesson of the first region
  const visit = useMemo(() => loadVisit(), []), visited = visit ? regions.find(r => r.id === visit.region) : undefined, first = regions[0];
<<<<<<< HEAD
  const counts = useMemo(() => Object.fromEntries(regions.map(r => [r.id, loadSavedCounts(r.id)])), []); // eslint-disable-line react-hooks/exhaustive-deps
  /** The small picture of an organ card: its own organ where the icon set has one, otherwise the icon of its body system. */
  const REGION_ICON: Record<string, ReactNode> = {brain: <Brain size={22}/>, eye: <Eye size={22}/>, ear: <Ear size={22}/>, heart: <Heart size={22}/>, lung: <Wind size={22}/>, diaphragm: <Waves size={22}/>};
  const SYSTEM_ICON = (icon: string, size = 22): ReactNode => icon === 'nervous' ? <Brain size={size}/> : icon === 'circulation' ? <Heart size={size}/> : icon === 'digestive' ? <Utensils size={size}/> : icon === 'urinary' ? <Droplets size={size}/> : icon === 'reproductive' ? <Dna size={size}/> : icon === 'wall' ? <Layers size={size}/> : <Activity size={size}/>;
  const systemOfRegion = (id: string) => organGroups(regions.filter(r => r.group === 'organ')).find(g => g.regions.some(r => r.id === id))?.system.icon;
=======
>>>>>>> origin/main
  const card = (r: typeof regions[number]) => <a key={r.id} className="quiz-hub-card" href={learnHashOf(r.id)} data-part={r.id}>
    {r.group === 'organ' && <span className="quiz-hub-pic" aria-hidden="true">{REGION_ICON[r.id] ?? SYSTEM_ICON(systemOfRegion(r.id) ?? 'other')}</span>}<span className="quiz-hub-text"><b>{r.label}</b><small>{r.english}</small><em>{cleared[r.id] ? `已過關 ${cleared[r.id]} 關` : '尚未開始'}{badges[r.id] && badges[r.id]!.tier !== 'none' ? <span className="learn-badge-chip" data-badge={badges[r.id]!.tier}>{badgeName(badges[r.id]!.tier)}</span> : null}</em>{counts[r.id] && <span className="quiz-hub-bar" role="progressbar" aria-label={`${r.label}已過關 ${counts[r.id]!.passed} / ${counts[r.id]!.total} 關`} aria-valuemin={0} aria-valuemax={counts[r.id]!.total} aria-valuenow={counts[r.id]!.passed}><i style={{width: `${Math.round(counts[r.id]!.passed / counts[r.id]!.total * 100)}%`}}/></span>}</span><ChevronRight size={18}/>
  </a>;
  return <main className="quiz-app quiz-hub learn-hub-page" lang="zh-Hant">
    <header className="quiz-header">
      <a className="quiz-back" href="#/" aria-label="返回圖譜"><ArrowLeft size={18}/><span>返回圖譜</span></a>
      <ModeNav current="learn"/>
      <span className="quiz-header-tag">選擇區域</span>
    </header>
    <div className="quiz-hub-content">
      {(visited || first) && <section className="lesson-card lesson-resume learn-continue" data-continue={visited ? 'resume' : 'start'} aria-label={visited ? '繼續上次' : '從這裡開始'}>
        <span><b lang="zh-Hant">{visited ? '繼續上次' : '從這裡開始'}</b><small lang="en">{visited ? 'Continue where you left off' : 'Start here'}</small>
          <em>{visited ? `${visited.label} · ${visit!.zh}` : `${first!.label}：從第一關學起`}</em></span>
        <a className="quiz-primary" data-slot="quiz-button" data-action={visited ? 'resume' : 'start'} href={`${learnHashOf((visited ?? first!).id)}?continue=1`}>{visited ? '繼續' : '開始'} <ArrowRight size={16}/></a>
      </section>}
      <section className="quiz-intro quiz-intro-wide quiz-hub-intro">
        <div className="quiz-kicker"><GraduationCap size={15}/> 學習</div>
        <h1 tabIndex={-1}>從哪個區域開始學？</h1>
        <p>每個區域分成多個小關卡，每關 4 至 12 個構造。每關三步：先「認識」，再「練習」，最後「過關測驗」，答對 80% 以上才解鎖下一關。在 Quiz 常答錯的構造會在地圖上標示，提醒你複習。</p>
      </section>
      <div className="quiz-hub-regions quiz-setup-card quiz-setup-bigcard"><RegionGroups tile={card} organSystems systemIcon={icon => SYSTEM_ICON(icon, 16)}/></div>
    </div>
  </main>;
}
