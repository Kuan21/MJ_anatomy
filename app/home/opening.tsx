import {useEffect, useRef, useState} from 'react';

const BASE = import.meta.env.BASE_URL;
/** 隱藏的骨名骨骼：只用網站自己已有的骨骼名稱（英文名與圖譜相同，中文名與圖譜用詞一致）。 */
export const BONE_NAMES: [string, string][] = [
  ['Frontal bone', '額骨'], ['Occipital bone', '枕骨'], ['Left parietal bone', '左頂骨'], ['Right parietal bone', '右頂骨'], ['Left temporal bone', '左顳骨'], ['Right temporal bone', '右顳骨'],
  ['Left maxilla', '左上顎骨'], ['Right maxilla', '右上顎骨'], ['Mandible', '下顎骨'], ['Hyoid bone', '舌骨'], ['Atlas', '寰椎'], ['Axis', '樞椎'],
  ['Fifth cervical vertebra', '第五頸椎'], ['Fifth thoracic vertebra', '第五胸椎'], ['Eighth thoracic vertebra', '第八胸椎'], ['Eleventh thoracic vertebra', '第十一胸椎'],
  ['First lumbar vertebra', '第一腰椎'], ['Fourth lumbar vertebra', '第四腰椎'], ['Fifth lumbar vertebra', '第五腰椎'], ['Sacrum', '薦骨'], ['Body of sternum', '胸骨體'],
  ['Left clavicle', '左鎖骨'], ['Right clavicle', '右鎖骨'], ['Left scapula', '左肩胛骨'], ['Right scapula', '右肩胛骨'], ['Left humerus', '左肱骨'], ['Right humerus', '右肱骨'],
  ['Left radius', '左橈骨'], ['Right radius', '右橈骨'], ['Left ulna', '左尺骨'], ['Right ulna', '右尺骨'], ['Left hip bone', '左髖骨'], ['Right hip bone', '右髖骨'],
  ['Left femur', '左股骨'], ['Right femur', '右股骨'], ['Left patella', '左髕骨'], ['Right patella', '右髕骨'], ['Left tibia', '左脛骨'], ['Right tibia', '右脛骨'],
  ['Left fibula', '左腓骨'], ['Right fibula', '右腓骨'], ['Left talus', '左距骨'], ['Right talus', '右距骨'], ['Left calcaneus', '左跟骨'], ['Right calcaneus', '右跟骨'],
];
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const PLAY_MS = 6500;

/** 把骨骼剪影填滿骨名：先把骨骼圖淡化，再只在剪影裡寫字。 */
function paintNames(canvas: HTMLCanvasElement, img: HTMLImageElement, zh: boolean) {
  const w = (canvas.width = img.naturalWidth), h = (canvas.height = img.naturalHeight), ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, w, h); ctx.drawImage(img, 0, 0);
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = 'rgba(250,247,238,.86)'; ctx.fillRect(0, 0, w, h);
  const size = Math.round(h / 105); ctx.font = `600 ${size}px "Noto Sans TC", Inter, sans-serif`; ctx.fillStyle = '#4c3f2e'; ctx.textBaseline = 'top';
  let i = 0;
  for (let y = 0; y < h; y += size * 1.18) {
    let x = -((i * 37) % 90);
    while (x < w) {const n = BONE_NAMES[i++ % BONE_NAMES.length][zh ? 1 : 0]; ctx.fillText(n, x, y); x += ctx.measureText(n).width + size * .9;}
  }
}

/** 開場：肌肉 → 骨骼（心臟跳動）。自動播放一次後停在骨骼，也可拖動滑桿；離開畫面暫停；「減少動態效果」時直接停在骨骼。
 * 圖片是本站 3D 模型（圖譜預設全身）的渲染，不載入任何 3D 模型。 */
export default function Opening({onHome, onSkip}: {onHome: () => void; onSkip: () => void}) {
  const box = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), bone = useRef<HTMLImageElement>(null);
  const [t, setT] = useState(() => (reduced() ? 1 : 0)), [egg, setEgg] = useState<0 | 1 | 2>(0), [visible, setVisible] = useState(true);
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
  useEffect(() => {
    const c = canvas.current, img = bone.current; if (!egg || !c || !img) return;
    const draw = () => paintNames(c, img, egg === 2);
    if (img.complete && img.naturalWidth) draw(); else img.addEventListener('load', draw, {once: true});
  }, [egg]);
  const atEnd = t >= 1;
  const seg = (a: number, b: number) => {const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x);}; // 緩入緩出
  const toSection = seg(0, .5), toBone = seg(.5, 1);
  const muscle = 1 - toSection, section = toSection - toBone, e = toBone;
  return <section className="home-open" ref={box} aria-label="開場">
    <div className="home-open-text"><h1>MJ Anatomy</h1><p>從肌肉到骨骼，<br/>一層一層看人體。</p></div>
    <div className={`home-open-fig${visible ? '' : ' paused'}`}>
      {/* 隱藏彩蛋：停在骨骼後再點一下；沒有任何提示 */}
      <div className="home-open-click" onClick={() => atEnd && setEgg(v => (v === 2 ? 0 : ((v + 1) as 1 | 2)))}>
        <img className="layer" src={`${BASE}assets/home/open-muscle.webp`} alt="" style={{opacity: egg ? 0 : muscle}} decoding="async"/>
        <img className="layer" src={`${BASE}assets/home/open-section.webp`} alt="" style={{opacity: egg ? 0 : section}} decoding="async"/>
        <img className="layer heart-sec" src={`${BASE}assets/home/open-section-heart.webp`} alt="" style={{opacity: egg ? 0 : section}} decoding="async"/>
        <img className="layer" ref={bone} src={`${BASE}assets/home/open-bone.webp`} alt="人體骨骼與心臟" style={{opacity: egg ? 0 : e}} decoding="async"/>
        <img className="heart-in" src={`${BASE}assets/home/heart.webp`} alt="" style={{opacity: egg ? 0 : Math.max(0, (e - .35) / .65)}} decoding="async"/>
        <canvas ref={canvas} className="layer" aria-hidden="true" style={{opacity: egg ? 1 : 0}}/>
      </div>
    </div>
    <div className="home-open-ctl">
      <div className="home-open-slider"><span>肌肉 Muscles</span>
        <input type="range" min={0} max={100} value={Math.round(t * 100)} aria-label="開場層次：肌肉、半側剖面、骨骼" onChange={ev => {playing.current = false; setEgg(0); setT(Number(ev.target.value) / 100);}}/>
        <span>骨骼 Skeleton</span></div>
      <p className="home-open-mid">中間：半側剖面 Half section</p>
      <div className="home-row">
        <button type="button" className="home-btn light" onClick={onHome}><b>Home</b><span>往下看首頁</span></button>
        <button type="button" className="home-btn dark" onClick={onSkip}><b>Skip</b><span>直接進入 3D 模型</span></button>
      </div>
    </div>
  </section>;
}
