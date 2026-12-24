import {useEffect, useMemo} from 'react';
import {ArrowLeft, RotateCcw} from 'lucide-react';
import {QUIZ_REGIONS, orderedRegions, type QuizRegionId, type QuizStructure} from './catalogue';
import {pairKeyOf} from './lessons';
import {ModeNav} from './mode-nav';
import {groupReview, plainName, reviewLessons, reviewStartHash, reviewTotal, scanReview} from './review-hub';
import {useCatalogues} from './use-catalogue';
import './quiz.css';

/** 我要溫: one page with everything the learner got wrong, answered with a hint or marked 需重溫, cut by region and group; each group has 「只溫這組」, which asks just those structures. Right answers leave the list. */
export default function ReviewHub() {
  useEffect(() => {document.title = '我要溫 · MJ Anatomy';}, []);
  const byRegion = useMemo(() => scanReview(), []);
  const regions = orderedRegions().filter(r => byRegion[r.id]?.length);
  const {loaded, failed, reload} = useCatalogues(regions.map(r => r.id));
  const total = reviewTotal(byRegion);
  /** The two sides of a pair are one name on the list. */
  const names = (list: QuizStructure[]) => [...new Map(list.map(s => [pairKeyOf(s), s])).values()];
  return <main className="quiz-app quiz-hub review-hub-page" lang="zh-Hant">
    <header className="quiz-header">
      <a className="quiz-back" href="#/" aria-label="返回圖譜"><ArrowLeft size={18}/><span>返回圖譜</span></a>
      <ModeNav current="review"/>
      <span className="quiz-header-tag">只溫不會的</span>
    </header>
    <div className="quiz-hub-content">
      <section className="quiz-intro quiz-intro-wide quiz-hub-intro">
        <div className="quiz-kicker"><RotateCcw size={15}/> REVIEW</div>
        <h1 tabIndex={-1}>我要溫</h1>
        <p>這裡只列出你答錯、用過提示或需要重溫的構造，從學習、Quiz 與模擬考試匯集而來。每一組按「只溫這組」，就只出這幾個構造的題目；溫對的會自動從清單移出。</p>
      </section>
      {!total && <section className="quiz-setup-card quiz-setup-bigcard review-empty" role="status"><p>目前沒有要重溫的構造。去<a href="#/learn">學習</a>或<a href="#/quiz">Quiz</a>走一輪，答錯的會出現在這裡。</p></section>}
      {failed.length > 0 && <div className="quiz-error" role="alert">有 {failed.length} 個區域的題庫沒載入。<button data-slot="quiz-button" onClick={reload}>重新載入</button></div>}
      {regions.filter(r => !loaded[r.id as QuizRegionId] || groupReview(loaded[r.id as QuizRegionId]!.structures, QUIZ_REGIONS[r.id as QuizRegionId].sections, byRegion[r.id]).length).map(r => {
        const catalogue = loaded[r.id as QuizRegionId], ids = byRegion[r.id], groups = catalogue ? groupReview(catalogue.structures, QUIZ_REGIONS[r.id as QuizRegionId].sections, ids, reviewLessons(r.id, catalogue)) : [];
        const count = catalogue ? names(groups.flatMap(g => g.structures)).length : ids.length;
        return <section key={r.id} className="quiz-setup-card quiz-setup-bigcard review-region" data-part={r.id} aria-label={`${r.label}要重溫的構造`}>
          <div className="review-region-head"><h2>{r.label}<small>{r.english}</small></h2><span className="review-count">{count} 個</span>
            <a className="quiz-primary review-start" data-slot="quiz-button" href={reviewStartHash(r.id, 'all')}>整區重溫</a></div>
          {!catalogue && !failed.includes(r.id as QuizRegionId) && <p className="quiz-pool-note" role="status">正在載入題庫…</p>}
          {groups.map(g => <div key={g.id} className="review-group" data-group={g.id}>
            <div className="review-group-head"><h3>{g.label}<small>{g.english}</small></h3><span className="review-count">{names(g.structures).length} 個</span>
              <a className="quiz-primary review-start" data-slot="quiz-button" href={reviewStartHash(r.id, g.id)}>只溫這組</a></div>
            <ul className="review-names">{names(g.structures).map(s => <li key={s.id}>{plainName(s.chinese ?? s.name)}<small>{plainName(s.name)}</small></li>)}</ul>
          </div>)}
        </section>;
      })}
    </div>
  </main>;
}
