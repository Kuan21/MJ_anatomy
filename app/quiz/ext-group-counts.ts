import {extendedOnly, type QuizCatalogue} from './catalogue';
import {extGroupOf, isGroupedRegion, type ExtGroupId} from './extended-groups';

/** How many structures each group of 「延伸範圍」 holds in this catalogue (the structures that the region asks: not the other part's, never those of the default range). Used to show only the groups that have questions. */
export function extGroupCounts(catalogue: QuizCatalogue): Record<ExtGroupId, number> {
  const out: Record<ExtGroupId, number> = {bone: 0, oral: 0, nasal: 0, spine: 0, other: 0};
  if (!isGroupedRegion(catalogue.region)) return out;
  const seen = new Set<string>();
  for (const s of catalogue.structures) {
    if (s.contextOnly || (s as {viewOnly?: true}).viewOnly || !extendedOnly(s, catalogue.region)) continue;
    const key = `${extGroupOf(s.name, s.system)}|${s.name.toLowerCase().replace(/\b(left|right)\b/g, '').replace(/\s+/g, ' ').trim()}`;
    if (seen.has(key)) continue;
    seen.add(key); out[extGroupOf(s.name, s.system)]++;
  }
  return out;
}
/** The sum over several catalogues (the Quiz setup page with several regions chosen); a region whose catalogue is not loaded yet makes the counts unknown (undefined: show every group). */
export function sumExtGroupCounts(catalogues: (QuizCatalogue | undefined)[]): Record<ExtGroupId, number> | undefined {
  if (!catalogues.length || catalogues.some(c => !c)) return undefined;
  const out: Record<ExtGroupId, number> = {bone: 0, oral: 0, nasal: 0, spine: 0, other: 0};
  for (const c of catalogues) { const n = extGroupCounts(c!); for (const k of Object.keys(out) as ExtGroupId[]) out[k] += n[k]; }
  return out;
}
