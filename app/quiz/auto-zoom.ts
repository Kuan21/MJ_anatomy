import {useCallback, useState} from 'react';

/** 「鏡頭自動對準題目」: in 看結構寫名稱 (and 逐字練習) every question opens on the whole region and flies to the structure that is asked; on by default, remembered on this device only. */
const KEY = 'mj-quiz-auto-zoom';
export function readAutoZoom(store: Pick<Storage, 'getItem'> | null = defaultStore()): boolean {
  try {return store?.getItem(KEY) !== 'off';} catch {return true;}
}
export function writeAutoZoom(on: boolean, store: Pick<Storage, 'setItem' | 'removeItem'> | null = defaultStore()) {
  try {if (on) store?.removeItem(KEY); else store?.setItem(KEY, 'off');} catch {/* not remembered */}
}
function defaultStore(): Storage | null {
  try {return typeof localStorage === 'undefined' ? null : localStorage;} catch {return null;}
}
export function useAutoZoom(): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(() => readAutoZoom());
  const set = useCallback((value: boolean) => {setOn(value); writeAutoZoom(value);}, []);
  return [on, set];
}
