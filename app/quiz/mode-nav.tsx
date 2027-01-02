import {EXAM_HASH, LEARN_HUB_HASH} from './catalogue';
import {REVIEW_HASH} from './review-hub';

export type StudyMode = 'learn' | 'quiz' | 'exam' | 'review' | 'records' | 'zoom';
/** 拉近猜: the camera starts very close and steps back; the earlier the right answer, the more points. */
export const ZOOM_HASH = '#/zoom';
/** 學習記錄: history of Quiz runs and mock exams, export and import (kept in this browser). */
export const RECORDS_HASH = '#/records';
/** The three separate entrances: learn (guided lessons), Quiz (checking yourself) and the mock exam (hardest). The exam entrance is only live once the exam page exists. */
export const STUDY_MODES: {id: StudyMode; label: string; english: string; hash: string; note: string}[] = [
  {id: 'learn', label: '學習', english: 'Learn', hash: LEARN_HUB_HASH, note: '關卡地圖：認識、練習、過關測驗'},
  {id: 'quiz', label: 'Quiz', english: 'Quiz', hash: '#/quiz', note: '自選範圍與題數，檢查自己'},
  {id: 'exam', label: '模擬考試', english: 'Mock exam', hash: EXAM_HASH, note: '倒數計時、順序打散，每題寫出名稱'},
];
/** A navigation label, English above and larger, Chinese below and smaller (the same look as the information cards). */
export function NavLabel({en, zh}: {en: string; zh: string}) {
  return <span className="nav-stack"><span className="nav-en" lang="en">{en}</span><span className="nav-zh" lang="zh-Hant">{zh}</span></span>;
}
/** English and Chinese of every entrance of the top navigation (the homepage design writes 學習 Learn / 測驗 Quiz / 模擬考試 Mock exam / 複習 Review). */
export const NAV_LABELS: Record<StudyMode, {en: string; zh: string}> = {
  learn: {en: 'Learn', zh: '學習'}, quiz: {en: 'Quiz', zh: '測驗'}, exam: {en: 'Mock exam', zh: '模擬考試'},
  zoom: {en: 'Zoom guess', zh: '拉近猜'}, review: {en: 'Review', zh: '複習'}, records: {en: 'Records', zh: '學習記錄'},
};
/** On a narrow screen the tabs scroll sideways inside their own bar; the tab of the page being shown is brought to the middle when the bar appears (no page scroll is involved). */
function scrollToCurrentTab(bar: HTMLElement | null) {
  const tab = bar?.querySelector<HTMLElement>('[aria-current=page]');
  if (bar && tab && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = Math.max(0, tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2);
}
/** The mode tabs of every study page. */
export function ModeNav({current}: {current: StudyMode}) {
  return <nav className="mode-nav" aria-label="學習模式" ref={scrollToCurrentTab}>
    {STUDY_MODES.map(m => <a key={m.id} className={`mode-nav-link mode-${m.id}`} href={m.hash} aria-current={m.id === current ? 'page' : undefined} title={m.note}><NavLabel {...NAV_LABELS[m.id]}/></a>)}
    <a className="mode-nav-link mode-zoom" href={ZOOM_HASH} aria-current={current === 'zoom' ? 'page' : undefined} title="鏡頭從特寫開始，越早答對分數越高"><NavLabel {...NAV_LABELS.zoom}/></a>
    <a className="mode-nav-link mode-review" href={REVIEW_HASH} aria-current={current === 'review' ? 'page' : undefined} title="只複習答錯、用過提示或需要複習的構造"><NavLabel {...NAV_LABELS.review}/></a>
    <a className="mode-nav-link mode-records" href={RECORDS_HASH} aria-current={current === 'records' ? 'page' : undefined} title="做過的 Quiz 與模擬考試、匯出與匯入記錄"><NavLabel {...NAV_LABELS.records}/></a>
  </nav>;
}
