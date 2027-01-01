import {useEffect, useRef, useState} from 'react';

const BASE = import.meta.env.BASE_URL;
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const PLAY_MS = 6500;

/** 開場：肌肉 → 骨骼（心臟跳動）。自動播放一次後停在骨骼，也可拖動滑桿；離開畫面暫停；「減少動態效果」時直接停在骨骼。
 * 圖片是本站 3D 模型（圖譜預設全身）的渲染，不載入任何 3D 模型。 */
export default function Opening({onHome, onSkip}: {onHome: () => void; onSkip: () => void}) {
  const box = useRef<HTMLElement>(null);
  const [t, setT] = useState(() => (reduced() ? 1 : 0)), [visible, setVisible] = useState(true);
  const playing = useRef(!reduced()), t0 = useRef<number | null>(null);
  useEffect(() => {
    const el = box.current; if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), {threshold: .1}); io.observe(el); return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!visible || !playing.current) {t0.current = null; return;}
    let raf = 0;
    const step = (now: number) => {
      if (!playing.current) return;
      t0.current ??= now - t * PLAY_MS;
      const v = Math.min(1, (now - t0.current) / PLAY_MS); setT(v);
      if (v < 1) raf = requestAnimationFrame(step); else playing.current = false;
    };
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps
  const seg = (a: number, b: number) => {const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x);}; // 緩入緩出
  const toSection = seg(0, .5), toBone = seg(.5, 1);
  const muscle = 1 - toSection, section = toSection - toBone, e = toBone;
  return <section className="home-open" ref={box} aria-label="開場">
    <div className="home-open-text"><h1>MJ Anatomy</h1><p>從肌肉到骨骼，<br/>一層一層看人體。</p></div>
    <div className={`home-open-fig${visible ? '' : ' paused'}`}>
      <div className="home-open-click">
        <img className="layer" src={`${BASE}assets/home/open-muscle.webp`} alt="" style={{opacity: muscle}} decoding="async"/>
        <img className="layer" src={`${BASE}assets/home/open-section.webp`} alt="" style={{opacity: section}} decoding="async"/>
        <img className="layer heart-sec" src={`${BASE}assets/home/open-section-heart.webp`} alt="" style={{opacity: section}} decoding="async"/>
        <img className="layer" src={`${BASE}assets/home/open-bone.webp`} alt="人體骨骼與心臟" style={{opacity: e}} decoding="async"/>
        <img className="heart-in" src={`${BASE}assets/home/heart.webp`} alt="" style={{opacity: Math.max(0, (e - .35) / .65)}} decoding="async"/>
      </div>
    </div>
    <div className="home-open-ctl">
      <div className="home-open-slider"><span>肌肉 Muscles</span>
        <input type="range" min={0} max={100} value={Math.round(t * 100)} aria-label="開場層次：肌肉、半側剖面、骨骼" onChange={ev => {playing.current = false; setT(Number(ev.target.value) / 100);}}/>
        <span>骨骼 Skeleton</span></div>
      <p className="home-open-mid">中間：半側剖面 Half section</p>
      <div className="home-row">
        <button type="button" className="home-btn light" onClick={onHome}><b>Home</b><span>往下看首頁</span></button>
        <button type="button" className="home-btn dark" onClick={onSkip}><b>Skip</b><span>直接進入 3D 模型</span></button>
      </div>
    </div>
  </section>;
}
