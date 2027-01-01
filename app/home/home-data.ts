import {QUIZ_REGIONS, type QuizRegionId} from '../quiz/catalogue';

/** 首頁人體地圖：七個部位。名稱、學習與測驗的位置全部取自 Quiz 的區域目錄，全站同名。 */
export interface MapRegion {id: QuizRegionId; text: string; /** 地圖上可點選的範圍（成對的部位有兩塊），占人體圖的百分比 */ boxes: {x: number; y: number; w: number; h: number}[]}
export const MAP_REGIONS: MapRegion[] = [
  {id: 'head', text: '從腦、眼睛到顏面肌肉，看十二對腦神經往哪裡走。', boxes: [{x: 40, y: 2, w: 23, h: 12.5}]},
  {id: 'neck', text: '分清楚頸部三角，找到頸動脈、內頸靜脈和迷走神經。', boxes: [{x: 44, y: 14.5, w: 14, h: 5}]},
  {id: 'thorax', text: '心臟和肺怎麼排列？從大血管開始，一層一層看進去。', boxes: [{x: 31, y: 19.5, w: 38, h: 14}]},
  {id: 'abdomen', text: '認識肝、胃、腸的位置，再追蹤供應它們的血管。', boxes: [{x: 35, y: 33.5, w: 31, h: 10}]},
  {id: 'pelvis', text: '把骨盆底肌肉和器官放在一起看，位置更好記。', boxes: [{x: 37, y: 43.5, w: 27, h: 7}]},
  {id: 'upper-limb', text: '從臂神經叢到指尖，看每條神經控制哪些肌肉。', boxes: [{x: 16, y: 17.5, w: 20, h: 37}, {x: 67, y: 17.5, w: 17, h: 40}]},
  {id: 'lower-limb', text: '沿著股動脈往下走，認識大腿、小腿和足部。', boxes: [{x: 31, y: 50.5, w: 38, h: 47.5}]},
];
export const regionLabel = (id: QuizRegionId) => ({zh: QUIZ_REGIONS[id].label, en: QUIZ_REGIONS[id].english});

/** 日常動作：只列網站裡真的有對應動畫或詳細模式的項目，按下去就到那裡。 */
export const MOMENTS = [
  {q: '吞下一口水', a: '咽部肌肉與食道', hash: '#/animation/swallow'},
  {q: '心臟跳一下', a: '心腔、瓣膜與血流', hash: '#/organ/heart'},
  {q: '眼睛往旁邊看', a: '眼外肌與眼球運動', hash: '#/organ/eye'},
  {q: '聽到一個聲音', a: '耳與聽覺', hash: '#/organ/ear'},
  {q: '眨眼、皺眉、微笑', a: '十二對腦神經', hash: '#/animation/cranial-nerves'},
];

/** 繼續上次：讀學習（關卡地圖）在本機存的進度，取最近一次動過的區域；沒有紀錄回傳 null（顯示「從這裡開始」）。 */
export interface Resume {region: QuizRegionId; passed: number; started: number; at: string}
type Store = Pick<Storage, 'getItem'> & Partial<Pick<Storage, 'key' | 'length'>>;
export function lastLearned(store: Store | null = (() => {try {return localStorage;} catch {return null;}})()): Resume | null {
  if (!store || typeof store.length !== 'number' || !store.key) return null;
  let best: Resume | null = null;
  for (let i = 0; i < store.length; i++) {
    const key = store.key(i), m = key ? /^mj-learn:(.+)$/.exec(key) : null;
    if (!key || !m || !(m[1] in QUIZ_REGIONS)) continue;
    try {
      const map = JSON.parse(store.getItem(key) ?? '{}') as Record<string, {started?: string; passed?: boolean; at?: string}>;
      let at = '', passed = 0, started = 0;
      for (const p of Object.values(map)) {
        if (!p || typeof p !== 'object') continue;
        if (p.passed) passed++; else if (p.started) started++;
        for (const t of [p.at, p.started]) if (typeof t === 'string' && t > at) at = t;
      }
      if ((passed || started) && (!best || at > best.at)) best = {region: m[1] as QuizRegionId, passed, started, at};
    } catch { /* 讀不了的紀錄略過 */ }
  }
  return best;
}
