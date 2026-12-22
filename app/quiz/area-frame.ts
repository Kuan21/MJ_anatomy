import type {QuizStructure} from './catalogue';

/** Learning steps where the learner picks the answer on the model (練習, 過關測驗): the camera opens on an area, never on the answer itself.
 * The area holds the answer and its nearest structures of the same kind (4–6 when there are that many close by); nothing is coloured or glowing, and the centre of the view is moved
 * a little by chance, so the answer is not in the middle of the picture and is not the only structure fully in it. */
export const AREA_MEMBERS = {min: 4, max: 6};

const centreOf = (s: QuizStructure) => s.bounds[0].map((v, i) => (v + s.bounds[1][i]) / 2);
const gap = (a: QuizStructure, b: QuizStructure) => {
  let d2 = 0;
  for (let i = 0; i < 3; i++) {const g = Math.max(a.bounds[0][i] - b.bounds[1][i], b.bounds[0][i] - a.bounds[1][i], 0); d2 += g * g;}
  return Math.sqrt(d2);
};
const diagonal = (s: QuizStructure) => Math.hypot(...s.bounds[1].map((v, i) => v - s.bounds[0][i]));

/** How large the area may be: the diagonal of the box that holds the answer and its members is at most `max(minimum, factor × the answer's own diagonal)` metres, and never more than `ceiling`.
 * Without it the nearest six structures of a long vessel or nerve (the abdomen: aorta, iliac and renal vessels) spread over the whole region and the picture was the whole abdomen (RG-14). */
export const AREA_LIMIT = {factor: 2.6, minimum: .12, ceiling: .3};
const unionDiagonal = (lo: number[], hi: number[], s: QuizStructure) => Math.hypot(...[0, 1, 2].map(i => Math.max(hi[i], s.bounds[1][i]) - Math.min(lo[i], s.bounds[0][i])));

/** The nearest structures of the same body system on the same side (or midline), without a second copy of the answer's own name. A neighbour is left out when it is much farther away than the answer is long, or when
 * taking it would make the area larger than AREA_LIMIT (the next nearest one is tried instead), so the picture is a close-up of the answer and the few structures beside it. */
export function areaMembers(structures: QuizStructure[], target: QuizStructure, max = AREA_MEMBERS.max): QuizStructure[] {
  const reach = Math.max(.08, diagonal(target) * 8), c = centreOf(target), names = new Set([target.name]);
  const cap = Math.min(AREA_LIMIT.ceiling, Math.max(AREA_LIMIT.minimum, diagonal(target) * AREA_LIMIT.factor)), limit = Math.max(cap, diagonal(target));
  const near = structures
    .filter(s => s.id !== target.id && s.system === target.system && (target.side === 'midline' || s.side === 'midline' || s.side === target.side))
    .map(s => ({s, d: gap(target, s), m: Math.hypot(...centreOf(s).map((v, i) => v - c[i]))}))
    .filter(x => x.d <= reach)
    .sort((a, b) => a.d - b.d || a.m - b.m);
  const out: QuizStructure[] = [], lo = [...target.bounds[0]], hi = [...target.bounds[1]];
  for (const {s} of near) {
    if (out.length >= max) break;
    if (names.has(s.name)) continue;
    if (unionDiagonal(lo, hi, s) > limit) continue;
    names.add(s.name); out.push(s);
    for (let i = 0; i < 3; i++) {lo[i] = Math.min(lo[i], s.bounds[0][i]); hi[i] = Math.max(hi[i], s.bounds[1][i]);}
  }
  return out;
}

/** The box of the area: the answer and its members, with a margin. */
export function areaBounds(target: QuizStructure, members: QuizStructure[], margin = .02): [number[], number[]] {
  const lo = [...target.bounds[0]], hi = [...target.bounds[1]];
  for (const m of members) for (let i = 0; i < 3; i++) {lo[i] = Math.min(lo[i], m.bounds[0][i]); hi[i] = Math.max(hi[i], m.bounds[1][i]);}
  return [lo.map(v => v - margin), hi.map(v => v + margin)];
}

/** Where the answer may sit on the screen (normalised device coordinates, -1 … 1 from the centre): clearly off the middle, still well inside the picture. */
export const AREA_SCREEN = {minFromCentre: .22, maxFromCentre: .62};
export const answerOffCentre = (x: number, y: number) => {const r = Math.hypot(x, y); return r >= AREA_SCREEN.minFromCentre && r <= AREA_SCREEN.maxFromCentre;};
