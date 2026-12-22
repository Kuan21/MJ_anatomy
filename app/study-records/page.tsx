import {useEffect, useRef, useState} from 'react';
import {AlertCircle, ArrowLeft, Download, History, Upload} from 'lucide-react';
import {ModeNav} from '../quiz/mode-nav';
import {HISTORY_SHOWN, clearHistory, collectRecords, exportFileName, exportRecords, importRecords, loadHistory, requestPersistence, type HistoryEntry, type ImportSummary, type PersistState} from './store';
import '../quiz/quiz.css';
import './records.css';

const KIND_LABEL = {quiz: 'Quiz', exam: '模擬考試'} as const;
const PERSIST_TEXT: Record<PersistState, string> = {
  persisted: '已請瀏覽器保留這個網站的儲存，空間不足時較不會被自動清掉。',
  'not-persisted': '瀏覽器尚未答應保留儲存（空間不足時可能被清掉）。常用的話，請把網站加入主畫面，並定期匯出記錄備份。',
  unsupported: '這個瀏覽器不支援「保留儲存」的請求，請定期匯出記錄備份。',
};
/** 2026/12/17 13:05 (local time). */
export const formatWhen = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : new Intl.DateTimeFormat('zh-TW', {year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false}).format(d);
};
/** 1 小時 05 分 / 12 分 08 秒 / 45 秒. */
export const formatSpent = (seconds: number | null) => {
  if (seconds === null) return '—';
  const h = Math.floor(seconds / 3600), m = Math.floor(seconds % 3600 / 60), s = seconds % 60, p = (n: number) => String(n).padStart(2, '0');
  return h ? `${h} 小時 ${p(m)} 分` : m ? `${m} 分 ${p(s)} 秒` : `${s} 秒`;
};
const scoreText = (e: HistoryEntry) => `${Number.isInteger(e.score) ? e.score : e.score.toFixed(1)} / ${e.count}`;
const percentText = (e: HistoryEntry) => e.count ? `${Math.round(e.score / e.count * 100)}%` : '—';

/** 學習記錄: what was done in Quiz and the mock exam, plus export / import of all progress, for moving it between a computer and an iPad. Everything stays in this browser. */
export default function StudyRecords() {
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory()), [persist, setPersist] = useState<PersistState | null>(null);
  const [confirmClear, setConfirmClear] = useState(false), [message, setMessage] = useState<ImportSummary | null>(null), [busy, setBusy] = useState(false);
  const [cleared, setCleared] = useState(0);
  const file = useRef<HTMLInputElement>(null);
  useEffect(() => {document.title = '學習記錄 · MJ Anatomy';}, []);
  useEffect(() => {void requestPersistence().then(setPersist);}, []);
  const bundle = collectRecords(), passed = Object.values(bundle.learn).reduce((n, region) => n + Object.values(region).filter(p => p.passed).length, 0);
  const stars = Object.values(bundle.lessons).reduce((n, region) => n + Object.values(region).reduce((m, r) => m + r.stars, 0), 0);

  const doExport = () => {
    try {
      const blob = new Blob([JSON.stringify(exportRecords(), null, 1)], {type: 'application/json'}), url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = exportFileName(); document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setMessage({ok: true, reason: '已匯出記錄檔，請存到可以傳給另一部裝置的地方（例如雲端硬碟或 AirDrop）。', learn: 0, lessons: 0, review: 0, mistakes: 0, history: 0, dropped: 0});
    } catch { setMessage({ok: false, reason: '匯出失敗，請再試一次。', learn: 0, lessons: 0, review: 0, mistakes: 0, history: 0, dropped: 0}); }
  };
  const doImport = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true);
    try {
      if (f.size > 2 * 1024 * 1024) setMessage({ok: false, reason: '檔案太大，不是由本網站匯出的記錄。', learn: 0, lessons: 0, review: 0, mistakes: 0, history: 0, dropped: 0});
      else {const result = importRecords(await f.text()); setMessage(result); setHistory(loadHistory());}
    } catch { setMessage({ok: false, reason: '讀不到這個檔案。', learn: 0, lessons: 0, review: 0, mistakes: 0, history: 0, dropped: 0}); }
    setBusy(false);
    if (file.current) file.current.value = '';
  };
  const doClear = () => {clearHistory(); setHistory([]); setConfirmClear(false); setCleared(n => n + 1);};
  const shown = history.slice(0, HISTORY_SHOWN);

  return <main className="quiz-app records-page" lang="zh-Hant">
    <header className="quiz-header">
      <a className="quiz-back" href="#/" aria-label="返回圖譜"><ArrowLeft size={18}/><span>返回圖譜</span></a>
      <ModeNav current="records"/>
      <span className="quiz-header-tag">記錄</span>
    </header>
    <div className="records-content">
      <section className="quiz-intro quiz-intro-wide">
        <div className="quiz-kicker"><History size={15}/> YOUR RECORDS</div>
        <h1 tabIndex={-1}>學習記錄</h1>
        <p>這裡列出最近做過的 Quiz 與模擬考試，也可以把學習關卡、星星與記錄匯出成檔案，在電腦與 iPad 之間搬移。記錄只存在這部裝置的這個瀏覽器，不會上傳。</p>
        <p className="records-notice" role="note"><AlertCircle size={14}/> 使用私密瀏覽，或清除網站資料，會把記錄一併清掉；iPad 建議用 Safari 的「加入主畫面」，從主畫面圖示開啟使用。</p>
      </section>
      <section className="records-card" aria-label="學習進度摘要">
        <h2>學習進度<small>已存在這部裝置</small></h2>
        <p className="records-summary">學習關卡已通過 <b>{passed}</b> 關 · 累計星星 <b>{stars}</b> 顆</p>
        <p className="records-persist" role="status">{persist ? PERSIST_TEXT[persist] : '正在請瀏覽器保留儲存…'}</p>
      </section>
      <section className="records-card" aria-label="最近的 Quiz 與模擬考試">
        <h2>最近 {HISTORY_SHOWN} 次<small>Quiz 與模擬考試</small></h2>
        {shown.length ? <div className="records-table-wrap"><table className="records-table">
          <thead><tr><th scope="col">日期時間</th><th scope="col">種類</th><th scope="col">範圍</th><th scope="col" className="num">題數</th><th scope="col" className="num">分數</th><th scope="col" className="num">用時</th></tr></thead>
          <tbody>{shown.map(e => <tr key={e.id} data-kind={e.kind}>
            <td>{formatWhen(e.at)}</td><td>{KIND_LABEL[e.kind]}{e.mode === 'letters' && <small className="records-mode">逐字練習{e.wrong !== undefined ? `・錯字 ${e.wrong}` : ''}</small>}</td><td>{e.scope || '—'}</td><td className="num">{e.count}</td><td className="num">{scoreText(e)}<small>{percentText(e)}</small></td><td className="num">{formatSpent(e.seconds)}</td>
          </tr>)}</tbody>
        </table></div> : <p className="records-empty" role="status" key={cleared}>還沒有記錄。做完一回 Quiz 或模擬考試後，成績會出現在這裡。</p>}
        {shown.length > 0 && <div className="records-actions">
          {confirmClear
            ? <><span role="alert">要清除全部 {history.length} 筆做題記錄嗎？（學習關卡與星星不受影響）</span><button type="button" data-slot="quiz-button" className="quiz-secondary" onClick={doClear}>確定清除</button><button type="button" data-slot="quiz-button" className="quiz-text-button" onClick={() => setConfirmClear(false)}>取消</button></>
            : <button type="button" data-slot="quiz-button" className="quiz-text-button" onClick={() => setConfirmClear(true)}>清除做題記錄</button>}
        </div>}
      </section>
      <section className="records-card" aria-label="匯出與匯入">
        <h2>匯出與匯入<small>在電腦與 iPad 之間搬記錄</small></h2>
        <p>在一部裝置按「匯出記錄」存成檔案，到另一部裝置按「匯入記錄」選那個檔案。兩邊的記錄會合併：同一筆不會重複，較新的進度不會被蓋掉，已通過的關卡與星星不會減少。</p>
        <div className="records-actions">
          <button type="button" data-slot="quiz-button" className="quiz-primary" onClick={doExport}><Download size={16}/>匯出記錄</button>
          <button type="button" data-slot="quiz-button" className="quiz-secondary" disabled={busy} onClick={() => file.current?.click()}><Upload size={16}/>匯入記錄</button>
          <input ref={file} type="file" accept="application/json,.json" hidden aria-label="選擇要匯入的記錄檔" onChange={e => void doImport(e.target.files?.[0])}/>
        </div>
        {message && <p className={`records-message ${message.ok ? 'is-ok' : 'is-bad'}`} role="status" aria-live="polite">
          {message.reason ?? `已匯入並合併：學習關卡 ${message.learn} 項、星星 ${message.lessons} 項、複習排程 ${message.review} 項、做錯清單 ${message.mistakes} 題、做題記錄新增 ${message.history} 筆${message.dropped ? `（略過 ${message.dropped} 筆格式不正確的資料）` : ''}。`}
        </p>}
      </section>
    </div>
  </main>;
}
