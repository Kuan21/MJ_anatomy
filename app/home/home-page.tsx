import {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {QUIZ_REGIONS, learnHashOf} from '../quiz/catalogue';
import {loadSetup, saveSetup} from '../quiz/setup';
import {MAP_REGIONS, MOMENTS, lastLearned, regionLabel} from './home-data';
import Opening from './opening';
import './home.css';

const BASE = import.meta.env.BASE_URL;
const SCROLL_KEY = 'mj-home-scroll';
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** 小狐狸：和載入畫面同一張圖，只取第一格（坐姿）。 */
const Fox = () => <div className="home-fox" role="img" aria-label="小狐狸" style={{backgroundImage: `url(${BASE}assets/fox/turn-right.webp)`}}/>;

/** 首頁（#/home）：人體地圖、繼續上次、學習／測驗／模擬考試入口、日常動作、走進 3D 人體。只用輕量圖片，不載入任何 3D 模型；按「進入 3D 模型」才開始下載。 */
export default function HomePage() {
  const root = useRef<HTMLDivElement>(null), windowRef = useRef<HTMLButtonElement>(null);
  const [picked, setPicked] = useState(MAP_REGIONS[2].id);
  const [entering, setEntering] = useState<null | {x: number; y: number; r: number}>(null);
  const resume = useMemo(() => lastLearned(), []);
  useEffect(() => {document.title = 'MJ Anatomy 首頁';}, []);
  // 從 3D 主頁的標誌回到首頁時，回到離開前的捲動位置
  useLayoutEffect(() => {
    const el = root.current; if (!el) return;
    try {const y = Number(sessionStorage.getItem(SCROLL_KEY)); if (y > 0) el.scrollTop = y;} catch { /* 沒有儲存空間就從頂端開始 */ }
    const save = () => {try {sessionStorage.setItem(SCROLL_KEY, String(el.scrollTop));} catch { /* 略過 */}};
    el.addEventListener('scroll', save, {passive: true});
    return () => el.removeEventListener('scroll', save);
  }, []);
  const cur = MAP_REGIONS.find(r => r.id === picked)!, label = regionLabel(cur.id);
  /** 考 10 題：把測驗設定改成只考這一區、10 題，再到測驗設定頁按開始。 */
  const quizTen = () => {
    const setup = loadSetup();
    saveSetup({...setup, regions: {[cur.id]: ['all']}, count: 10, remember: true});
    location.hash = '#/quiz';
  };
  const enter = () => {
    void import('../page'); // 圖譜程式先備妥；完整模型要到這一刻才開始下載
    const rect = windowRef.current?.getBoundingClientRect();
    if (reduced() || !rect) {location.hash = ''; return;}
    setEntering({x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, r: rect.width / 2});
    // 圓形視窗放大到整個畫面後才切到 3D 主頁；完整模型從這一刻才開始下載
    setTimeout(() => {location.hash = '';}, 950);
  };
  return <div className="home-page" ref={root} lang="zh-Hant">
    <header className="home-head">
      <a className="home-logo" href="#/home" onClick={e => {e.preventDefault(); root.current?.scrollTo({top: 0, behavior: reduced() ? 'auto' : 'smooth'});}}>MJ Anatomy</a>
      <nav aria-label="主選單">
        <a href="#/learn"><b>Learn</b><span>學習</span></a>
        <a href="#/quiz"><b>Quiz</b><span>測驗</span></a>
        <a href="#/exam"><b>Mock exam</b><span>模擬考試</span></a>
        <a href="#/review"><b>Review</b><span>複習</span></a>
      </nav>
    </header>

    <Opening onHome={() => root.current?.querySelector('.home-hero')?.scrollIntoView({behavior: reduced() ? 'auto' : 'smooth'})} onSkip={() => {location.hash = '';}}/>

    <section className="home-hero" id="top">
      <div className="home-hero-in">
        <div className="home-lead">
          <h2 className="home-h1">點一下身體，<br/>從那裡學起。</h2>
          <p>轉動 3D 模型，看清楚每個構造，再考考自己。</p>
          <div className="home-row">
            <button type="button" className="home-btn dark" onClick={enter}><b>Explore</b><span>開始探索</span></button>
            <a className="home-btn light" href={resume ? learnHashOf(resume.region) : '#/learn'}><b>Continue</b><span>繼續上次</span></a>
          </div>
        </div>
        <div className="home-map">
          <div className="home-map-img" role="group" aria-label="人體圖：點選部位">
            <img src={`${BASE}assets/home/body.webp`} alt="" width={640} height={1280} decoding="async"/>
            {MAP_REGIONS.flatMap(r => r.boxes.map((b, i) => <button key={`${r.id}${i}`} type="button" className={r.id === picked ? 'hot on' : 'hot'} aria-pressed={r.id === picked} aria-label={`${regionLabel(r.id).zh} ${regionLabel(r.id).en}`}
              style={{left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%`}} onClick={() => setPicked(r.id)}/>))}
          </div>
        </div>
        <div className="home-side">
          <div className="home-card" aria-live="polite">
            <h2>{label.zh}</h2><p className="en">{label.en}</p><p>{cur.text}</p>
            <div className="home-row">
              <a className="home-btn red" href={learnHashOf(cur.id)}><b>Learn this region</b><span>學這一區</span></a>
              <button type="button" className="home-btn pale" onClick={quizTen}><b>10-question quiz</b><span>考 10 題</span></button>
            </div>
          </div>
          <div className="home-chips" role="group" aria-label="部位">
            {MAP_REGIONS.map(r => <button key={r.id} type="button" className={r.id === picked ? 'on' : ''} aria-pressed={r.id === picked} onClick={() => setPicked(r.id)}>{regionLabel(r.id).zh}</button>)}
          </div>
        </div>
      </div>
    </section>

    <section className="home-cont" id="continue"><div className="home-cont-in">
      <Fox/>
      <div className="home-cont-text">
        {resume ? <>
          <h2>繼續上次：{regionLabel(resume.region).zh}</h2>
          <p>{regionLabel(resume.region).en}，已過關 {resume.passed} 關{resume.started ? `，還有 ${resume.started} 關進行中` : ''}</p>
        </> : <>
          <h2>從這裡開始</h2>
          <p>還沒有學習紀錄。選一個部位，從第一關走起。</p>
        </>}
      </div>
      <a className="home-btn gold" href={resume ? learnHashOf(resume.region) : '#/learn'}><b>{resume ? 'Next' : 'Start'}</b><span>{resume ? '下一步' : '開始'}</span></a>
    </div></section>

    <section className="home-ways" id="ways">
      <h2>先學，再考，最後計時。</h2>
      <div className="home-ways-grid">
        <a className="way learn" href="#/learn"><h3><b>Learn</b> 學習</h3><p>沿著關卡走，一次只認識幾個構造。</p></a>
        <a className="way quiz" href="#/quiz"><h3><b>Quiz</b> 測驗</h3><p>自己選範圍，馬上知道哪裡不熟。</p></a>
        <a className="way exam" href="#/exam"><h3><b>Mock exam</b> 模擬考試</h3><p>一站一根針，時間到就換下一站。</p></a>
      </div>
    </section>

    <section className="home-moments">
      <div className="home-moments-in">
        <h2>這時候，身體裡發生什麼事？</h2>
        <p>選一個日常動作，看模型動起來。</p>
        <div className="home-moment-grid">
          {MOMENTS.map(m => <a key={m.q} href={m.hash}><b>{m.q}</b><span>{m.a}</span></a>)}
        </div>
      </div>
    </section>

    <section className="home-enter" id="enter">
      <h2>走進 3D 人體</h2>
      <p>點下按鈕才會載入完整模型。</p>
      <button type="button" className="home-heart-window" ref={windowRef} onClick={enter} aria-label="進入 3D 模型 Enter 3D model">
        <img className="home-heart" src={`${BASE}assets/home/heart.webp`} alt="" width={480} height={480} loading="lazy" decoding="async"/>
      </button>
      <button type="button" className="home-btn dark big" onClick={enter}><b>Enter 3D model</b><span>進入 3D 模型</span></button>
    </section>

    <footer className="home-foot"><span>MJ Anatomy</span><a href={`${BASE}ATTRIBUTION.md`}>Source and credits 來源與授權</a></footer>

    {entering && <div className="home-transit" role="status" aria-live="polite" style={{['--x' as string]: `${entering.x}px`, ['--y' as string]: `${entering.y}px`, ['--r' as string]: `${entering.r}px`}}>
      <img src={`${BASE}assets/home/heart.webp`} alt=""/>
      <div className="home-transit-load"><Fox/><span>正在載入 3D 模型…</span></div>
    </div>}
  </div>;
}
