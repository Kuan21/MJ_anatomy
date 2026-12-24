import {useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction} from 'react';
import {cleanBase, type BloodFlow, type BloodFlowUi, type FlowPick} from '../blood-flow/panel';
import type {BloodFlowState} from '../blood-flow/overlay';
import type {FlowIndex, FlowNetwork} from '../blood-flow/types';
import {BRAIN_GROUPS} from './brain-catalogue';
import type {BrainPart, BrainViewState} from './brain-types';

/** Id of a structure in the flow data (scripts/blood-flow/brain.mjs): the viewer numbers its parts while it loads, so the side and the name are used. */
export const flowId = (p: Pick<BrainPart, 'side' | 'en'>): string => `${p.side}|${p.en}`;
const REGION = 'brain', CORTEX = ['frontal', 'parietal', 'temporal', 'occipital', 'limbic', 'insula', 'interlobar', 'cortex-other'];
/** What is on screen while the blood flows: the vessels of the choice and, see-through around them, the cortex. */
export const flowView = (kind: BloodFlowUi['kind'], cover: boolean, peripheral: string[]): Partial<BrainViewState> => ({
  hiddenGroups: BRAIN_GROUPS.map(g => g.id).filter(id => !(id === 'arteries' && kind !== 'vein' || id === 'veins' && kind !== 'artery' || cover && CORTEX.includes(id))),
  hiddenParts: peripheral, glass: cover, isolate: null, peel: 0,
});

/** The blood-flow animation of the brain detail mode: the same choices and controls as in the regions of the body (app/blood-flow/panel.tsx). Switching it off puts the earlier view back. */
export function useBrainFlow(ready: boolean, view: BrainViewState, setView: Dispatch<SetStateAction<BrainViewState>>, peripheral: {current: string[]}): BloodFlow {
  const [url, setUrl] = useState<string | null>(null), [ui, setUi] = useState<BloodFlowUi | null>(null), [network, setNetwork] = useState<FlowNetwork | null>(null), [failed, setFailed] = useState(false);
  const before = useRef<BrainViewState | null>(null), on = !!ui;
  useEffect(() => {
    if (!ready) return; const stop = new AbortController();
    fetch(cleanBase('models/blood-flow/index.json'), {signal: stop.signal}).then(r => r.ok ? r.json() as Promise<FlowIndex> : null).then(i => setUrl(i?.regions?.find(r => r.id === REGION)?.url ?? null)).catch(() => {});
    return () => stop.abort();
  }, [ready]);
  useEffect(() => {
    if (!on || !url || network) return; const stop = new AbortController(); setFailed(false);
    fetch(cleanBase(url), {signal: stop.signal}).then(r => {if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<FlowNetwork>;}).then(setNetwork).catch(() => {if (!stop.signal.aborted) setFailed(true);});
    return () => stop.abort();
  }, [on, url, network]);
  const kind = ui?.kind, cover = !!ui?.organs;
  useEffect(() => {if (kind) setView(v => ({...v, ...flowView(kind, cover, peripheral.current)}));}, [kind, cover]); // eslint-disable-line react-hooks/exhaustive-deps
  const change = (next: Partial<BloodFlowUi>) => setUi(u => {
    if (!u) return u; const to = {...u, ...next};
    if (next.kind && next.kind !== u.kind) {to.restart = u.restart + 1; const v = network?.vessels.find(x => x.name === u.start); if (v && next.kind !== 'both' && v.kind !== next.kind) to.start = undefined;}
    return to;
  });
  const stop = () => {before.current = null; setUi(null);};
  const turnOff = () => {const b = before.current; stop(); if (b) setView(v => ({...v, hiddenGroups: b.hiddenGroups, hiddenParts: b.hiddenParts, glass: b.glass, isolate: b.isolate, peel: b.peel, section: b.section}));};
  const turnOn = (pick: FlowPick) => {
    if (pick === 'nerves') return; if (ui) {change({kind: pick}); return;} if (!url) return;
    before.current = view; setView(v => ({...v, selectedIds: [], section: {...v.section, axis: 'none'}}));
    setUi({region: REGION, kind: pick, playing: true, speed: 1, restart: 0, organs: true, names: true, eased: false, nerves: false});
  };
  const labels = useMemo(() => network?.vessels.map(v => ({en: v.name, zh: v.zh ?? ''})), [network]);
  const slow = useRef(() => setUi(u => u && !u.eased ? {...u, eased: true, ...(u.kind === 'both' && !u.start ? {kind: 'artery' as const, restart: u.restart + 1} : {})} : u)).current;
  const scene = useMemo<BloodFlowState | undefined>(() => ui && network ? {network, start: ui.start, kind: ui.kind, playing: ui.playing, speed: ui.speed, restart: ui.restart, labels: ui.names ? labels : undefined, onSlow: ui.eased ? undefined : slow, eased: ui.eased} : undefined, [ui, network, labels, slow]);
  return {ui, available: !!url, network, failed, scene, nerveScene: undefined, turnOn, turnOff, stop, change, kinds: ['both', 'artery', 'vein'], coverLabel: {zh: '大腦皮質半透明', en: 'See-through cortex'}, pausedNote: '切開腦部時暫停顯示血流，切面選「不切」後恢復。'};
}
