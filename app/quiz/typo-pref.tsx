import {useEffect, useState} from 'react';
import {useSiteNames} from './site-names';

/**
 * 「拼字容錯」 (spelling tolerance) of the typed answer: on by default, a person can switch it off. The Quiz writing level and 拉近猜 show the switch under the answer box;
 * the mock exam never reads it and is always strict. The choice is kept in the browser.
 */
const KEY = 'mj.quiz.typo', EVENT = 'mj-typo-pref';
export const readTypoTolerance = () => {try {return localStorage.getItem(KEY) !== 'off';} catch {return true;}};
export const writeTypoTolerance = (on: boolean) => {
  try {if (on) localStorage.removeItem(KEY); else localStorage.setItem(KEY, 'off');} catch {/* storage unavailable: the choice lasts until reload */}
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(EVENT, {detail: on}));
};
export function useTypoTolerance(): boolean {
  useSiteNames();
  const [on, setOn] = useState(readTypoTolerance);
  useEffect(() => {if (typeof window === 'undefined') return; const f = (e: Event) => setOn(!!(e as CustomEvent<boolean>).detail); window.addEventListener(EVENT, f); return () => window.removeEventListener(EVENT, f);}, []);
  return on;
}
export function TypoToggle() {
  const on = useTypoTolerance();
  return <label className="quiz-context-toggle quiz-typo-toggle"><input type="checkbox" checked={on} onChange={e => writeTypoTolerance(e.target.checked)}/><span className="quiz-typo-text">拼字容錯：{on ? '開' : '關'}</span><small>錯一兩個字母仍算對，並顯示正確拼法</small></label>;
}
