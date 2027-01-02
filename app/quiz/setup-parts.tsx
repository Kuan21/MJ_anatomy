import {Check, ChevronDown, ChevronRight} from 'lucide-react';
import type {ReactNode} from 'react';
import {EXT_GROUPS, cleanGroups, isGroupedRegion, type ExtGroupId} from './extended-groups';
import {organGroups} from './organ-systems';
import {EXTENDED_NOTE, QUIZ_CATEGORIES, QUIZ_REGIONS, regionGroups, type QuizCategory, type QuizRegionDef, type QuizRegionId} from './catalogue';

/** The region/section picker and the kind-of-structure picker, shared by the Quiz setup and the mock exam setup. The lists come from the question data. */
/** The grouped, two-column layout of every region chooser (Quiz setup, mock exam, learn): 區域 then 器官, one tile per region, drawn by `tile`. The groups come from the question data. */
export function RegionGroups({tile, organSystems, systemIcon}: {tile: (r: QuizRegionDef) => ReactNode; /** the organs are listed by body system (學習 entrance) */ organSystems?: boolean; systemIcon?: (icon: string) => ReactNode}) {
  return <div className="quiz-region-groups">{regionGroups().map(g => <section key={g.id} className="quiz-region-group" data-group={g.id} aria-label={g.label}>
    <h3 className="quiz-region-group-title">{g.label}<small lang="en">{g.english}</small></h3>
    {organSystems && g.id === 'organ' ? organGroups(g.regions).map(o => <div key={o.system.id} className="quiz-organ-system" data-system={o.system.id}>
      <h4 className="quiz-organ-system-title">{systemIcon?.(o.system.icon)}{o.system.zh}<small lang="en">{o.system.en}</small></h4>
      <div className="quiz-setup-regions">{o.regions.map(tile)}</div>
    </div>) : <div className="quiz-setup-regions">{g.regions.map(tile)}</div>}
  </section>)}</div>;
}
export function RegionPicker({regions: picked, open, setOpen, onRegion, onSection}: {regions: Record<string, string[]>; open: string[]; setOpen: (f: (o: string[]) => string[]) => void; onRegion: (id: QuizRegionId) => void; onSection: (id: QuizRegionId, section: string) => void}) {
  return <RegionGroups tile={r => {
    const chosen = picked[r.id], expanded = open.includes(r.id), sections = chosen ?? [];
    return <div key={r.id} className={`setup-region ${chosen ? 'is-on' : ''} ${expanded ? 'is-open' : ''}`} data-region={r.id}>
      <div className="setup-region-row">
        <button type="button" data-slot="quiz-button" className="setup-region-main" aria-pressed={!!chosen} onClick={() => onRegion(r.id)}><span className="quiz-checkbox">{chosen && <Check size={12}/>}</span><span>{r.label}<small>{r.english}</small></span>
          {chosen && <em>{sections.includes('all') ? '整區' : `${sections.length} 個區段`}</em>}</button>
        <button type="button" data-slot="quiz-button" className="setup-expand" aria-expanded={expanded} aria-label={`${r.label}的區段`} onClick={() => setOpen(o => o.includes(r.id) ? o.filter(x => x !== r.id) : [...o, r.id])}>{expanded ? <ChevronDown size={16}/> : <ChevronRight size={16}/>}</button>
      </div>
      {expanded && <div className="setup-sections" role="group" aria-label={`${r.label}的區段`}>{r.sections.map(sec => <button type="button" data-slot="quiz-button" key={sec.id} aria-pressed={sections.includes(sec.id)} onClick={() => onSection(r.id, sec.id)}><span className="quiz-checkbox">{sections.includes(sec.id) && <Check size={12}/>}</span>{sec.id === 'all' ? `整個${r.label}` : sec.label}</button>)}</div>}
    </div>;
  }}/>;
}
/** Toggles a section in a region choice: 'all' is the whole region, ticking every real section is the whole region too, and a region with nothing ticked is dropped. */
export function toggleSectionIn(regions: Record<string, string[]>, id: QuizRegionId, section: string): Record<string, string[]> {
  const out = {...regions}, now = out[id] ?? [];
  let next = section === 'all' ? (now.includes('all') ? [] : ['all']) : now.includes(section) ? now.filter(x => x !== section) : [...now.filter(x => x !== 'all'), section];
  const real = QUIZ_REGIONS[id].sections.filter(x => x.id !== 'all').length;
  if (next.length >= real && !next.includes('all')) next = ['all'];
  if (next.length) out[id] = next; else delete out[id];
  return out;
}
export function toggleRegionIn(regions: Record<string, string[]>, id: QuizRegionId): Record<string, string[]> {
  const out = {...regions}; if (out[id]) delete out[id]; else out[id] = ['all']; return out;
}
export function CategoryPicker({value, onChange, count}: {value: QuizCategory[]; onChange: (next: QuizCategory[]) => void; count: (c: QuizCategory) => number | null}) {
  return <div className="quiz-system-grid quiz-category-grid">{QUIZ_CATEGORIES.map(c => {
    const on = value.includes(c.id), n = count(c.id);
    return <button type="button" data-slot="quiz-button" key={c.id} data-category={c.id} aria-pressed={on} disabled={n === 0} onClick={() => onChange(on ? value.filter(x => x !== c.id) : [...value, c.id])}><i style={{background: c.color}}/><span>{c.label}<small>{c.english}</small></span>{n !== null && <span className="quiz-count">{n}</span>}<span className="quiz-checkbox">{on && <Check size={12}/>}</span></button>;
  })}</div>;
}

/** 「包括延伸範圍」: shown only when a chosen region has a default range (EXTENDED_NOTE); off by default, so those regions ask only their default structures.
 * The head and neck (GROUPED_REGIONS) have no single switch: their extended range is cut into groups (app/quiz/extended-groups.ts) that are switched on one by one, all off by default. */
export function ExtendedToggle({regions, checked, onChange, groups, onGroups, groupsOnly, counts}: {regions: readonly string[]; checked: boolean; onChange: (on: boolean) => void; groups?: readonly string[]; onGroups?: (next: ExtGroupId[]) => void; /** how many structures each group holds in the chosen regions (extGroupCounts); a group of 0 is not shown (a group that is switched on stays, so it can be switched off); undefined shows every group */ counts?: Partial<Record<ExtGroupId, number>>; /** the mock exam: only the head and neck groups (the other regions have no extended range there) */ groupsOnly?: boolean}) {
  const grouped = !!onGroups && regions.some(isGroupedRegion);
  const notes = groupsOnly ? [] : regions.filter((id): id is QuizRegionId => !!EXTENDED_NOTE[id as QuizRegionId] && !(grouped && isGroupedRegion(id)));
  const picked = cleanGroups(groups);
  return <>
    {notes.length > 0 && <label className="quiz-context-toggle setup-extended"><input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)}/><span>包括延伸範圍<small>{notes.map(id => `${QUIZ_REGIONS[id].label}：${EXTENDED_NOTE[id]}`).join('；')}{checked ? '，已加入題庫' : '，預設不出題'}</small></span></label>}
    {grouped && <fieldset className="setup-extended-groups"><legend>包括延伸範圍（頭、頸）<small>{picked.length ? `已加入 ${picked.length} 組` : '預設不出題，可多選'}</small></legend>
      {EXT_GROUPS.filter(g => !counts || counts[g.id] !== 0 || picked.includes(g.id)).map(g => <label key={g.id} className="quiz-context-toggle setup-extended"><input type="checkbox" data-ext-group={g.id} checked={picked.includes(g.id)} onChange={e => onGroups!(cleanGroups(e.target.checked ? [...picked, g.id] : picked.filter(x => x !== g.id)))}/><span>{g.label}<small>{g.note}</small></span></label>)}
    </fieldset>}
  </>;
}
