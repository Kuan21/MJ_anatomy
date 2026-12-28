/** 「30 秒新手導覽」: four short cards for the first visit to the atlas (about 30 seconds to read). It names the buttons the page really has, by the names written on them; it shows once (the device remembers that it was seen or skipped) and can be opened again from the foot of the page. */
export interface TourStep {id: string; title: string; body: string}
export const TOUR_STEPS: readonly TourStep[] = [
  {id: 'select', title: '點構造，看資料', body: '在 3D 模型上點任何一個構造，右側會出現它的資訊卡。用滑鼠或手指拖曳旋轉，滾輪或雙指縮放。'},
  {id: 'search', title: '用名字找構造', body: '按上方的「Find a structure｜搜尋」（鍵盤按 / 也可以），輸入中文或英文名稱，點結果就會選到那個構造。'},
  {id: 'study', title: '三種方式練習', body: '「學習」一關一關走：認識、練習、過關測驗。「Quiz」自己選範圍檢測。「模擬考試」倒數計時、順序打散。'},
  {id: 'more', title: '還有這些', body: '「詳細模式」看心、腦、眼、耳等器官；左邊的面板切換系統與圖層；頁面最下方的「新手導覽」可以再看一次。'},
];
export const TOUR_SECONDS = 30;
const KEY = 'mj-welcome-tour';
type Store = Pick<Storage, 'getItem' | 'setItem'>;
const defaultStore = (): Store | null => {try {return typeof localStorage === 'undefined' ? null : localStorage;} catch {return null;}};
/** Has the tour been seen (finished or skipped) on this device? Storage that cannot be read counts as seen: a tour that could not be remembered would come back at every visit. An automated browser (navigator.webdriver) counts as seen too. */
export function tourSeen(store: Pick<Storage, 'getItem'> | null = defaultStore(), automated: boolean = typeof navigator !== 'undefined' && navigator.webdriver === true): boolean {
  // an automated browser (the checks and screenshots of CI) never gets the card on the page
  if (automated) return true;
  try {return !store || store.getItem(KEY) === '1';} catch {return true;}
}
export function markTourSeen(store: Pick<Storage, 'setItem'> | null = defaultStore()) {
  try {store?.setItem(KEY, '1');} catch {/* not remembered */}
}
/** `?tour=1` (or `#/?tour=1`) forces the tour to show, also in an automated browser, and the visit leaves nothing in the storage: it is for checking the tour, never part of normal use. */
export const tourForced = (search = typeof location !== 'undefined' ? location.search : '', hash = typeof location !== 'undefined' ? location.hash : ''): boolean =>
  /(?:^|[?&])tour=1(?:&|$)/.test(search) || /[?&]tour=1(?:&|$)/.test(hash);
/** The step after / before, never outside the list; `done` after the last. */
export const nextStep = (index: number) => index + 1 >= TOUR_STEPS.length ? {done: true as const, index} : {done: false as const, index: index + 1};
export const prevStep = (index: number) => Math.max(0, index - 1);
