import {memo,useDeferredValue,useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {X} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Combobox,ComboboxInput,ComboboxContent,ComboboxList,ComboboxItem,ComboboxEmpty} from '@/components/ui/combobox';
import type {Concept} from './anatomy';
import {scopeOf} from './mj-scope';
import {ORGAN_TITLES} from './organ/organ-ids';
import {querySearchIndex,type SearchEntry} from './mj-search';
import {smartSearch} from './mj-search-smart';
import {relatedResults,relatedRows,unmodeledFor,isCerebellar,CEREBELLAR_TAG_EN,CEREBELLAR_TAG_ZH,RELATED_NOTE_EN,RELATED_NOTE_ZH,UNMODELED_NOTE_EN,UNMODELED_NOTE_ZH} from './mj-related-search';

export const SEARCH_LIMIT=50,SEARCH_DEBOUNCE_MS=150;
/** Per-keystroke timings (ms), kept for measurement: echo = key press → typed text on screen, results = key press → results rendered. */
export const searchMetrics={echo:[] as number[],results:[] as number[]};
if(typeof window!=='undefined')(window as unknown as {__mjSearchMetrics:typeof searchMetrics}).__mjSearchMetrics=searchMetrics;
const keep=(list:number[],value:number)=>{list.push(value);if(list.length>400)list.shift();};
const SUGGESTIONS=['heart','brain','liver','stomach','spleen','pancreas','urinary bladder','trachea'];
/** What a result outside the atlas concepts is: the search index marks nerves, joint tissues, brain structures, neck vessels and special regions. */
/** Where a structure of an organ detail mode is drawn: 「在器官詳細模式：胃」 (the eye and the ear have their own modes). */
const organLabel=(organ?:string)=>`在器官詳細模式：${organ==='eye'?'眼':organ==='ear'?'耳':ORGAN_TITLES[organ as keyof typeof ORGAN_TITLES]??'器官'}`;
const KIND_ZH:Record<string,string>={nerve:'神經',joint:'關節組織',brain:'腦',vessel:'血管',space:'特殊區域',heart:'心臟'};

interface Props{index:SearchEntry[]|null;onChoose:(concept:Concept)=>void;onClose:()=>void;}

/**
 * Find-a-structure panel. It owns its own state, so typing re-renders only this panel (never the 3D scene, the layer list or the motion
 * panel). The text field echoes every keystroke at once; the search itself is debounced (150 ms), skipped while an IME is composing
 * (compositionstart → compositionend), runs against a prebuilt index and shows at most 50 results. Nothing in the 3D view changes until
 * a result is chosen.
 */
function SearchPanel({index,onChoose,onClose}:Props){
 const [typed,setTyped]=useState(''),[query,setQuery]=useState(''),composing=useRef(false),timer=useRef<ReturnType<typeof setTimeout>>(undefined),keyAt=useRef(0),resultsAt=useRef(0);
 const deferred=useDeferredValue(query);
 const commit=(value:string)=>{clearTimeout(timer.current);timer.current=setTimeout(()=>{timer.current=undefined;setQuery(value);},SEARCH_DEBOUNCE_MS);};
 const change=(value:string)=>{keyAt.current=performance.now();resultsAt.current=keyAt.current;setTyped(value);if(!composing.current)commit(value);};
 useLayoutEffect(()=>{if(keyAt.current){keep(searchMetrics.echo,performance.now()-keyAt.current);}},[typed]);
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 const items=useMemo(()=>{
  if(!index)return[] as SearchEntry[];
  const q=deferred.trim();
  if(!q){const by=new Map(index.map(e=>[e.concept.name.toLowerCase(),e]));return SUGGESTIONS.map(n=>by.get(n)).filter((e):e is SearchEntry=>!!e);}
  return querySearchIndex(index,q,SEARCH_LIMIT);
 },[index,deferred]);
 // related search: names the site does not model as such list the closest structures first (same rows as any result), then the ordinary matches
 const related=useMemo(()=>index&&deferred.trim()?relatedResults(index,deferred):undefined,[index,deferred]);
 // nothing found: the words in any order, then a typing slip mended (「你是不是要找…」); the ordinary results always come first
 // a structure without a model: say so, and list nothing (the ordinary matches only share a word with it, e.g. a meningeal nerve for the middle meningeal artery)
 const missing=useMemo(()=>deferred.trim()?unmodeledFor(deferred):undefined,[deferred]);
 const smart=useMemo(()=>index&&deferred.trim()&&!items.length&&!related&&!missing?smartSearch(index,deferred,SEARCH_LIMIT):undefined,[index,deferred,items,related,missing]);
 const rows=useMemo(()=>{
  if(missing)return [];
  if(!related)return smart&&smart.entries.length?smart.entries:items;
  return relatedRows(related.entries,items,SEARCH_LIMIT);
 },[related,items,smart,missing]);
 useEffect(()=>{if(resultsAt.current){keep(searchMetrics.results,performance.now()-resultsAt.current);resultsAt.current=0;}},[rows]);
 return <section className="search-panel glass" aria-label="搜尋構造"><div className="panel-heading"><span>Find a structure｜搜尋構造</span><Button variant="ghost" className="icon-button" onClick={onClose} aria-label="關閉搜尋"><X size={18}/></Button></div>
  <Combobox<SearchEntry> items={rows} value={null} onValueChange={entry=>{if(entry)onChoose(entry.concept);}} inputValue={typed} onInputValueChange={change} itemToStringLabel={e=>e.english} filter={null} open onOpenChange={open=>{if(!open)onClose();}}>
   <ComboboxInput autoFocus placeholder="Heart, femur, median nerve, 正中神經…" aria-label="輸入構造的中文或英文名稱" showTrigger={false}
    onCompositionStart={()=>{composing.current=true;clearTimeout(timer.current);}} onCompositionEnd={e=>{composing.current=false;commit((e.target as HTMLInputElement).value);}}/>
   <ComboboxContent className="anatomy-search-results"><ComboboxEmpty>{missing?'':index?'找不到符合的構造，請換個寫法或輸入更少的字。':'正在建立搜尋索引…'}</ComboboxEmpty>
    {missing&&<div className="search-related-note" role="note"><p>{UNMODELED_NOTE_ZH}<br/>{UNMODELED_NOTE_EN}</p><p className="search-related-reason">{missing.zh}｜{missing.en}</p></div>}
    {smart&&smart.entries.length>0&&<div className="search-related-note" role="note"><p>{smart.corrected?`沒有完全符合的構造。你是不是要找「${smart.corrected}」？以下是它的結果。`:'沒有完全符合的構造；以下是名稱同時包含你輸入的每個字（順序不拘）的構造。'}</p></div>}
    {related&&<div className="search-related-note" role="note"><p>{RELATED_NOTE_ZH}<br/>{RELATED_NOTE_EN}</p><p className="search-related-reason">{related.related.reasonZh}<br/>{related.related.reasonEn}</p></div>}
    <ComboboxList>{(e:SearchEntry)=><ComboboxItem key={e.concept.id} value={e}><span className="search-result-name">{e.english}{e.chinese&&<small>{e.chinese}</small>}</span>{related&&isCerebellar(e)&&<span className="search-region-tag" title={CEREBELLAR_TAG_EN}>{CEREBELLAR_TAG_ZH} {CEREBELLAR_TAG_EN}</span>}{scopeOf(e.concept.name,e.concept.elements)==='summary'&&<span className="scope-tag" title="範圍：摘要">摘要</span>}<span className="small-number">{e.kind==='organ'?organLabel(e.organ):e.kind?KIND_ZH[e.kind]??e.kind:null}</span></ComboboxItem>}</ComboboxList>
   </ComboboxContent></Combobox>
  <p className="search-note" role="status">{missing?'搜尋其他名稱可以找到附近的結構。':index&&deferred.trim()&&!rows.length?'找不到符合的構造。可以試試英文名、中文名、不加左右，或輸入更少的字；腦部構造請在腦部詳細模式搜尋。':query?`最多顯示 ${SEARCH_LIMIT} 筆；輸入更多字可找到較小的構造。`:'可先搜尋主要器官，或輸入任何構造的中文或英文名稱。'}</p></section>;
}
export default memo(SearchPanel);
