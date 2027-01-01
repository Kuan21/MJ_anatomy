import {isOrganId, ORGAN_TITLES} from '../app/organ/organ-ids';
import {createRoot} from 'react-dom/client';
import {Component, lazy, Suspense, useEffect, useState, type ReactNode} from 'react';
import '../app/globals.css';
import '../app/workspace-layout.css';
const Home = lazy(() => import('../app/page'));
const HomePage = lazy(() => import('../app/home/home-page'));
const SkeletonLab = lazy(() => import('../app/biomechanics-v2/lab'));
const RegionQuiz = lazy(() => import('../app/quiz/page'));
const QuizSetup = lazy(() => import('../app/quiz/setup-page'));
const QuizRun = lazy(() => import('../app/quiz/run'));
const LearnHub = lazy(() => import('../app/quiz/learn-hub'));
const LearnRegion = lazy(() => import('../app/quiz/learn'));
const ExamPage = lazy(() => import('../app/quiz/exam'));
const ZoomGuess = lazy(() => import('../app/quiz/zoom-guess-page'));
const ReviewHub = lazy(() => import('../app/quiz/review-page'));
const StudyRecords = lazy(() => import('../app/study-records/page'));
const HeartDetail = lazy(() => import('../app/organ/heart'));
const BrainDetail = lazy(() => import('../app/organ/brain'));
const OrganDetail = lazy(() => import('../app/organ/organ-detail'));
const EyeDetail = lazy(() => import('../app/organ/eye'));
const EarDetail = lazy(() => import('../app/ear-detail'));
const SwallowAnimation = lazy(() => import('../app/swallow/swallow-animation'));
import {requestPersistence} from '../app/study-records/store';
import {QUIZ_REGIONS, isExam, isLearnHub, isQuizHub, learnRegionOfHash, regionOfHash} from '../app/quiz/catalogue';
/** The Skeleton v2 lab is a developer preview: it opens only with ?dev=1 (optionally ?dev=1&lab=skeleton-v2) and has no link in the product. */
const devLab = () => {
  const params = new URLSearchParams(location.search);
  return params.get('dev') === '1' && (params.get('lab') ?? 'skeleton-v2') === 'skeleton-v2';
};
const Trouble = ({title, detail}: {title: string; detail?: string}) => <div role="alert" style={{padding: 32, maxWidth: 520, lineHeight: 1.7}}>
  <p style={{fontSize: 17, margin: '0 0 8px'}}>{title}</p>
  {detail && <p style={{fontSize: 13, color: '#66727f', margin: '0 0 16px', wordBreak: 'break-word'}}>{detail}</p>}
  <button type="button" onClick={() => location.reload()} style={{padding: '10px 16px', border: '1px solid #18253628', borderRadius: 4}}>重新載入</button>
</div>;
/** A screen that throws while rendering shows a message with a reload button instead of a blank page. */
class ErrorBoundary extends Component<{children: ReactNode}, {error: Error | null}> {
  state = {error: null as Error | null};
  static getDerivedStateFromError(error: Error) {return {error};}
  componentDidCatch(error: Error) {console.error('MJ Anatomy 畫面發生錯誤', error);}
  render() {return this.state.error ? <Trouble title="這個畫面發生錯誤，請重新載入。" detail={this.state.error.message}/> : this.props.children;}
}
function App() {
  const [hash, setHash] = useState(location.hash);
  // ask the browser to keep the study progress when space is short (it may decline; the records page shows the answer)
  useEffect(() => {void requestPersistence();}, []);
  // After a deployment the JS chunks of the previous build are gone: a tab opened before it cannot load the Quiz, heart or brain screen until it reloads.
  const [stale, setStale] = useState(false);
  useEffect(() => {
    const change = () => setHash(location.hash);
    const preloadError = (e: Event) => {e.preventDefault(); setStale(true);};
    window.addEventListener('hashchange', change);
    window.addEventListener('vite:preloadError', preloadError);
    return () => {window.removeEventListener('hashchange', change); window.removeEventListener('vite:preloadError', preloadError);};
  }, []);
  // The old micro-atlas links for the eye and ear return to the atlas; both now open as detail modes (#/organ/eye, #/organ/ear).
  useEffect(() => { if (/^#\/micro\/(?:eye|ear)\b/.test(hash)) { history.replaceState(null, '', location.pathname + location.search); setHash(''); } }, [hash]);
  // The old combined head-and-neck quiz and lessons are now two regions (頭, 頸) with a default range and 「包括延伸範圍」: the old addresses open the head.
  useEffect(() => { const m = /^#\/(quiz|learn)\/head-neck(\?.*)?$/.exec(hash); if (m) { const next = `#/${m[1]}/head`; history.replaceState(null, '', location.pathname + location.search + next); setHash(next); } }, [hash]);
  // a page may carry a query, e.g. #/organ/brain?select=<structure> from the atlas search
  const page = hash.split('?')[0];
  const quiz = regionOfHash(hash), hub = isQuizHub(hash), learn = learnRegionOfHash(page), learnHub = isLearnHub(page), exam = isExam(page), organId = /^#\/organ\/([a-z-]+)$/.exec(page)?.[1], viscera = organId && isOrganId(organId) ? organId : null;
  // The tab title follows the screen; going back to the atlas (also with the browser's back and forward buttons) must restore the main title.
  useEffect(() => {
    document.title = page === '#/home' ? 'MJ Anatomy 首頁' : page === '#/records' ? '學習記錄 · MJ Anatomy' : page === '#/review' ? '我要溫 · MJ Anatomy' : page === '#/organ/heart' ? '心臟詳細模式 · MJ Anatomy' : page === '#/organ/brain' ? '腦部詳細模式 · MJ Anatomy' : page === '#/organ/eye' ? '眼部詳細模式 · MJ Anatomy' : page === '#/organ/ear' ? '耳部詳細模式 · MJ Anatomy' : page === '#/animation/cranial-nerves' ? '十二對腦神經動畫 · MJ Anatomy' : page === '#/animation/swallow' ? '吞嚥動畫 · MJ Anatomy' : viscera ? `${ORGAN_TITLES[viscera]}詳細模式 · MJ Anatomy` : hub ? 'Quiz · MJ Anatomy' : learnHub ? '學習 · MJ Anatomy' : learn ? `${QUIZ_REGIONS[learn].label}學習 · MJ Anatomy` : exam ? '模擬考試 · MJ Anatomy' : page === '#/zoom' ? '拉近猜 · MJ Anatomy' : quiz ? `${QUIZ_REGIONS[quiz].label} Quiz · MJ Anatomy` : 'MJ Anatomy｜3D 解剖圖譜';
  }, [hash, hub, quiz, learn, learnHub, exam, viscera]);
  if (stale) return <Trouble title="網站已更新，請重新載入後再開啟這個畫面。"/>;
  return <ErrorBoundary><Suspense fallback={<div role="status" style={{padding: 32}}>正在載入 MJ Anatomy…</div>}>
    {page === '#/home' ? <HomePage/> : page === '#/records' ? <StudyRecords/> : page === '#/review' ? <ReviewHub/> : page === '#/organ/heart' ? <HeartDetail/> : page === '#/organ/brain' ? <BrainDetail/> : page === '#/organ/eye' ? <EyeDetail/> : page === '#/organ/ear' ? <EarDetail/> : page === '#/animation/cranial-nerves' ? <BrainDetail initialCranial/> : page === '#/animation/swallow' ? <SwallowAnimation onClose={() => {location.hash = '';}}/> : viscera ? <OrganDetail key={viscera} id={viscera}/> : hub ? <QuizSetup/> : page === '#/quiz/run' ? <QuizRun/> : learnHub ? <LearnHub/> : learn ? <LearnRegion key={learn} region={learn}/> : exam ? <ExamPage/> : page === '#/zoom' ? <ZoomGuess/> : quiz ? <RegionQuiz key={quiz} region={quiz}/> : devLab() ? <SkeletonLab/> : <Home initialRegion={hash === '#/atlas/lower' ? 'lower' : hash === '#/atlas/upper' ? 'upper' : 'whole'}/>}
  </Suspense></ErrorBoundary>;
}
createRoot(document.getElementById('root')!).render(<App/>);
