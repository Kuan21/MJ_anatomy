/** 學習「地區徽章」: each region's learning map earns a badge by how many of its lessons are passed: 銅徽章 at one third, 銀徽章 at two thirds, 金徽章 when every lesson is passed. The badge shows on the map of the region and on the card of the region
 * in the learning entrance. The entrance has no lessons loaded, so the map saves the last counts it saw (`saveBadgeSummary`) and the entrance reads them. */
export type BadgeTier = 'none' | 'bronze' | 'silver' | 'gold';
export const BADGES: readonly {tier: Exclude<BadgeTier, 'none'>; zh: string; en: string; /** the share of the lessons that must be passed */ share: number}[] = [
  {tier: 'bronze', zh: '銅徽章', en: 'Bronze badge', share: 1 / 3},
  {tier: 'silver', zh: '銀徽章', en: 'Silver badge', share: 2 / 3},
  {tier: 'gold', zh: '金徽章', en: 'Gold badge', share: 1},
];
/** How many lessons of `total` must be passed for a share (rounded up, at least 1). */
export const needed = (total: number, share: number) => Math.max(1, Math.ceil(total * share - 1e-9));
export interface BadgeState {tier: BadgeTier; passed: number; total: number; /** the badge after this one and how many more lessons it takes (none at gold) */ next?: {tier: Exclude<BadgeTier, 'none'>; zh: string; more: number}}
export function badgeOf(passed: number, total: number): BadgeState {
  const p = Math.max(0, Math.min(passed, total));
  if (total <= 0) return {tier: 'none', passed: 0, total: 0};
  let tier: BadgeTier = 'none';
  for (const b of BADGES) if (p >= needed(total, b.share)) tier = b.tier;
  const next = BADGES.find(b => p < needed(total, b.share));
  return {tier, passed: p, total, ...(next ? {next: {tier: next.tier, zh: next.zh, more: needed(total, next.share) - p}} : {})};
}
export const badgeName = (tier: BadgeTier) => BADGES.find(b => b.tier === tier)?.zh;

type Store = Pick<Storage, 'getItem' | 'setItem'>;
const KEY = (region: string) => `mj-learn-badge:${region}`;
const defaultStore = (): Store | null => {try {return typeof localStorage === 'undefined' ? null : localStorage;} catch {return null;}};
export function saveBadgeSummary(region: string, passed: number, total: number, store: Pick<Storage, 'setItem'> | null = defaultStore()) {
  try {store?.setItem(KEY(region), JSON.stringify({passed, total}));} catch {/* not remembered */}
}
/** The last counts the map saved (lessons passed and lessons in all), for a progress bar on the entrance; null when the map was never opened. */
export function loadSavedCounts(region: string, store: Pick<Storage, 'getItem'> | null = defaultStore()): {passed: number; total: number} | null {
  try {
    const raw = store?.getItem(KEY(region)); if (!raw) return null;
    const v = JSON.parse(raw) as {passed?: unknown; total?: unknown};
    return Number.isFinite(v.passed) && Number.isFinite(v.total) && Number(v.total) > 0 ? {passed: Math.max(0, Math.min(Number(v.passed), Number(v.total))), total: Number(v.total)} : null;
  } catch {return null;}
}
export function loadBadgeSummary(region: string, store: Pick<Storage, 'getItem'> | null = defaultStore()): BadgeState | null {
  try {
    const raw = store?.getItem(KEY(region)); if (!raw) return null;
    const v = JSON.parse(raw) as {passed?: unknown; total?: unknown};
    return Number.isFinite(v.passed) && Number.isFinite(v.total) && Number(v.total) > 0 ? badgeOf(Number(v.passed), Number(v.total)) : null;
  } catch {return null;}
}
