// 血管上下游圖：驗證資料、從選定的血管或區域產生流動計畫。純邏輯，不依賴 three.js 或 React。
import type {FlowData, FlowOptions, FlowPlan, FlowSegment, FlowVessel} from './types';

export interface FlowGraph {
  byName: Map<string, FlowVessel>;
  /** 資料不一致的地方（名稱不存在、上下游不對稱、類型不符）。空陣列表示可用。 */
  problems: string[];
}

export function buildGraph(data: FlowData): FlowGraph {
  const byName = new Map<string, FlowVessel>();
  const problems: string[] = [];
  for (const v of data.vessels) {
    if (byName.has(v.name)) problems.push(`重複的血管：${v.name}`);
    byName.set(v.name, v);
  }
  for (const v of data.vessels) {
    for (const n of v.downstream) {
      const d = byName.get(n);
      if (!d) problems.push(`${v.name} 的下游不存在：${n}`);
      else if (!d.upstream.includes(v.name)) problems.push(`${v.name}→${n} 上下游不對稱`);
    }
    for (const n of v.upstream) {
      const u = byName.get(n);
      if (!u) problems.push(`${v.name} 的上游不存在：${n}`);
      else if (!u.downstream.includes(v.name)) problems.push(`${n}→${v.name} 上下游不對稱`);
    }
    for (const n of v.anastomosis ?? []) {
      const a = byName.get(n);
      if (!a) problems.push(`${v.name} 的吻合對象不存在：${n}`);
      else if (!(a.anastomosis ?? []).includes(v.name)) problems.push(`${v.name}⇄${n} 吻合不對稱`);
    }
    if (!v.connected && !(v.gap && v.gap.length)) problems.push(`${v.name} 標示斷開但沒有寫明斷開處`);
  }
  return {byName, problems};
}

const linkConnected = (a: FlowVessel, b: FlowVessel) => a.connected && b.connected &&
  !(a.gap ?? []).some(g => g.with === b.name) && !(b.gap ?? []).some(g => g.with === a.name);

/**
 * 從選定的血管開始，沿血流方向（一路往下游）排出動畫計畫。
 * 起點不必是整條路徑的源頭：由使用者選的那一段真實上游開始。
 * 吻合處兩邊都排在同一時刻抵達，標 meet；斷開的連接不排，記入 skipped。
 */
export function planFrom(graph: FlowGraph, start: string | string[], opt: FlowOptions = {}): FlowPlan {
  const kinds = opt.kinds ?? ['artery', 'vein'];
  const per = opt.secondsPerVessel ?? 1;
  const starts = (Array.isArray(start) ? start : [start]).filter(n => graph.byName.has(n));
  const segments: FlowSegment[] = [];
  const skipped: FlowPlan['skipped'] = [];
  const arrival = new Map<string, number>();
  const queue: {name: string; at: number; depth: number}[] = starts.map(name => ({name, at: 0, depth: 0}));
  while (queue.length) {
    const {name, at, depth} = queue.shift()!;
    const v = graph.byName.get(name)!;
    if (!kinds.includes(v.kind)) continue;
    const seen = arrival.get(name);
    if (seen !== undefined && seen <= at) continue; // 同一段只在最早抵達時排一次
    if (seen === undefined) segments.push({vessel: name, kind: v.kind, delay: at, duration: per});
    arrival.set(name, at);
    if (opt.maxDepth !== undefined && depth >= opt.maxDepth) continue;
    for (const n of v.downstream) {
      const d = graph.byName.get(n);
      if (!d) continue;
      if (!linkConnected(v, d)) {
        const reason = [...(v.gap ?? []), ...(d.gap ?? [])].find(g => g.with === n || g.with === name)?.reason ?? '模型接口斷開';
        skipped.push({from: name, to: n, reason});
        continue;
      }
      queue.push({name: n, at: at + per, depth: depth + 1});
    }
  }
  // 吻合：兩邊都抵達時，標記為匯合，並讓它們同時結束於交會點。
  for (const s of segments) {
    const v = graph.byName.get(s.vessel)!;
    const partner = (v.anastomosis ?? []).find(n => arrival.has(n) && linkConnected(v, graph.byName.get(n)!));
    if (partner) s.meet = true;
  }
  const total = segments.reduce((m, s) => Math.max(m, s.delay + s.duration), 0);
  return {segments, total, skipped};
}

/** 區域＝一組血管名稱：找出區域內沒有上游（在區域內）的血管當作起點，各自從真實上游開始。 */
export function regionStarts(graph: FlowGraph, region: string[]): string[] {
  const set = new Set(region);
  return region.filter(n => {
    const v = graph.byName.get(n);
    return v && !v.upstream.some(u => set.has(u));
  });
}

/** 模型斷開處清單（交血管平順修接口；修好後才在該處顯示流動）。 */
export function listGaps(data: FlowData): {vessel: string; with: string; side: string; reason: string}[] {
  return data.vessels.flatMap(v => (v.gap ?? []).map(g => ({vessel: v.name, with: g.with, side: g.side, reason: g.reason})));
}
